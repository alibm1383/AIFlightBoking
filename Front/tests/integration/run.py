"""Provision disposable PostgreSQL + real backends and run browser integration tests.

Prerequisites: .NET 9 SDK, PostgreSQL server binaries, Python identity dependencies,
pytest, argon2-cffi, and npm dependencies/Playwright Chrome. No live database is used.
"""
import os
from pathlib import Path
import shutil
import signal
import socket
import subprocess
import sys
import tempfile
import time
from urllib.request import build_opener, ProxyHandler

FRONT = Path(__file__).resolve().parents[2]
ROOT = FRONT.parent
DOTNET = os.environ.get("DOTNET_COMMAND", "dotnet")
PYTHON = os.environ.get("PYTHON_COMMAND", sys.executable)
PG_BIN = Path(os.environ.get("PG_BIN", "/usr/lib/postgresql/16/bin"))


def free_port():
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        return sock.getsockname()[1]


def wait_ready(url, process, log):
    opener = build_opener(ProxyHandler({}))
    for _ in range(180):
        if process.poll() is not None:
            raise RuntimeError(f"Backend stopped. See {log}")
        try:
            with opener.open(url, timeout=1) as response:
                if response.status == 200:
                    return
        except OSError:
            pass
        time.sleep(0.5)
    raise RuntimeError(f"Backend startup timed out. See {log}")


def main():
    if not shutil.which(DOTNET) or not (PG_BIN / "initdb").is_file():
        raise RuntimeError("Install .NET 9 SDK and PostgreSQL server; configure DOTNET_COMMAND/PG_BIN if needed.")
    run_dir = Path(tempfile.mkdtemp(prefix="aiflight-integration-"))
    print(f"Integration logs and disposable data: {run_dir}", flush=True)
    env = os.environ.copy()
    env.update({
        "AIFLIGHT_INTEGRATION": "1", "DB_USER": "aiflight_test", "DB_PASSWORD": "",
        "DB_HOST": "127.0.0.1", "DB_PORT": str(free_port()), "DB_NAME": "aiflight_test",
        "SECRET_KEY": "isolated-local-integration-test-key-only",
        "INTEGRATION_STATIC_DIR": str(run_dir / "identity-static"),
        "PYTHONPATH": str(ROOT / "backend/identity-service"),
        "PYTHONDONTWRITEBYTECODE": "1",
        "DOTNET_CLI_HOME": str(run_dir / "dotnet-home"),
        "DOTNET_NOLOGO": "1", "DOTNET_CLI_TELEMETRY_OPTOUT": "1",
        "NUGET_PACKAGES": os.environ.get("NUGET_PACKAGES", "/tmp/aiflight-nuget"),
        "NO_PROXY": "127.0.0.1,localhost", "no_proxy": "127.0.0.1,localhost",
        "VITE_API_BASE_URL": "",
        "INTEGRATION_FRONTEND_PORT": str(free_port()),
    })
    identity_port, flight_port = free_port(), free_port()
    env.update({
        "IDENTITY_PORT": str(identity_port),
        "ACCOUNT_API_TARGET": f"http://127.0.0.1:{identity_port}",
        "TRAVEL_API_TARGET": f"http://127.0.0.1:{flight_port}",
        "ConnectionStrings__DefaultConnection":
            f"Host=127.0.0.1;Port={env['DB_PORT']};Database=aiflight_test;Username=aiflight_test",
    })
    processes, handles = [], []
    database_started = False
    try:
        subprocess.run([str(PG_BIN / "initdb"), "-D", str(run_dir / "pgdata"),
                        "-U", "aiflight_test", "--auth=trust", "--no-locale", "--encoding=UTF8"],
                       check=True, stdout=subprocess.DEVNULL)
        subprocess.run([str(PG_BIN / "pg_ctl"), "-D", str(run_dir / "pgdata"),
                        "-l", str(run_dir / "postgres.log"), "-o",
                        f"-h 127.0.0.1 -p {env['DB_PORT']} -k {run_dir}", "-w", "start"], check=True)
        database_started = True
        host_project = FRONT / "tests/integration/flight-host/FlightIntegration.csproj"
        artifacts = run_dir / "artifacts"
        build_log = run_dir / "build.log"
        with build_log.open("w") as handle:
            built = subprocess.run([DOTNET, "build", str(host_project), "--nologo", "-v", "quiet",
                                    "--artifacts-path", str(artifacts)], env=env,
                                   stdout=handle, stderr=subprocess.STDOUT)
        if built.returncode:
            raise RuntimeError(f"Flight backend build failed. See {build_log}")
        (run_dir / "wwwroot").mkdir()
        for name, command, cwd, url in [
            ("flight", [DOTNET, str(artifacts / "bin/FlightIntegration/debug/FlightIntegration.dll"),
                        "--urls", env["TRAVEL_API_TARGET"]], run_dir,
             env["TRAVEL_API_TARGET"] + "/health"),
            ("identity", [PYTHON, str(FRONT / "tests/integration/identity_host.py")], run_dir,
             env["ACCOUNT_API_TARGET"] + "/"),
        ]:
            log_path = run_dir / f"{name}.log"
            handle = log_path.open("w")
            handles.append(handle)
            process = subprocess.Popen(command, cwd=cwd, env=env, stdout=handle,
                                       stderr=subprocess.STDOUT, start_new_session=True)
            processes.append(process)
            wait_ready(url, process, log_path)
        # Backend integration tests share only the disposable database dependencies.
        backend_tests = subprocess.run([PYTHON, "-m", "pytest", "app/tests", "-q", "-p", "no:cacheprovider"],
                                      cwd=ROOT / "backend/identity-service", env=env)
        result = subprocess.run(["npx", "playwright", "test", "--config", "playwright.integration.config.ts"],
                                cwd=FRONT, env=env)
        return result.returncode or backend_tests.returncode
    finally:
        for process in reversed(processes):
            if process.poll() is None:
                os.killpg(process.pid, signal.SIGTERM)
                try:
                    process.wait(timeout=10)
                except subprocess.TimeoutExpired:
                    os.killpg(process.pid, signal.SIGKILL)
                    process.wait()
        for handle in handles:
            handle.close()
        if database_started:
            subprocess.run([str(PG_BIN / "pg_ctl"), "-D", str(run_dir / "pgdata"),
                            "-m", "immediate", "-w", "stop"], check=False)
        # Keep logs for diagnosis; database and uploaded test files are disposable.
        shutil.rmtree(run_dir / "pgdata", ignore_errors=True)
        shutil.rmtree(run_dir / "wwwroot", ignore_errors=True)
        shutil.rmtree(run_dir / "identity-static", ignore_errors=True)
        shutil.rmtree(run_dir / "artifacts", ignore_errors=True)


if __name__ == "__main__":
    sys.exit(main())
