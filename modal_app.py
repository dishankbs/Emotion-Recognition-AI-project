 
import modal
import sys
import os

app = modal.App("emotion-recognition-api")

image = (
    modal.Image.debian_slim(python_version="3.11")
    .apt_install("libgl1", "libglib2.0-0")
    .pip_install_from_requirements("requirements.txt")
    .add_local_dir("backend", remote_path="/root/project/backend")
    .add_local_dir("face", remote_path="/root/project/face")
    .add_local_dir("audio", remote_path="/root/project/audio")
    .add_local_dir("text", remote_path="/root/project/text")
    .add_local_dir("fusion_v2", remote_path="/root/project/fusion_v2")
    .add_local_dir("checkpoints", remote_path="/root/project/checkpoints")
    .add_local_file(
        "haarcascade_frontalface_default.xml",
        remote_path="/root/project/haarcascade_frontalface_default.xml"
    )
)

@app.function(
    image=image,
    memory=4096,
    cpu=2,
    timeout=900,
    scaledown_window=300,
)
@modal.asgi_app()
def fastapi_app():
    os.chdir("/root/project")
    sys.path.insert(0, "/root/project")

    from backend.app import app as web_app

    return web_app
