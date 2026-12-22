# Neon Meteor Rush — DevOps Project

A complete browser arcade game packaged as a small Nginx container. The player dodges falling meteors and collects cyan energy orbs.

## Game controls
- Desktop: `A` / `D` or `←` / `→`
- Mobile: drag the ship with your finger
- Collect cyan orbs (+25 points); avoid red meteors.
- Best score is saved in the browser.

## 1. Run locally (no Docker)
Open `index.html` in a modern browser.

## 2. Run with Docker
From this project directory:

```bash
docker build -t neon-meteor-rush:1.0 .
docker run -d --name neon-game -p 8080:80 --restart unless-stopped neon-meteor-rush:1.0
```

Open http://localhost:8080

Useful commands:
```bash
docker ps
docker logs neon-game
docker inspect neon-game
docker stop neon-game
docker rm neon-game
```

## 3. Run with Docker Compose
```bash
docker compose up -d --build
docker compose ps
docker compose logs -f
docker compose down
```
Open http://localhost:8080

## 4. Git and GitHub
Create an empty GitHub repository, then run:
```bash
git init
git add .
git commit -m "Initial Neon Meteor Rush game"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/neon-meteor-rush.git
git push -u origin main
```
Replace `YOUR-USERNAME` with your GitHub username.

## 5. GitHub Actions CI
The workflow at `.github/workflows/ci.yml` automatically checks source files, builds the Docker image and runs a container smoke test on pushes and pull requests to `main`/`master`.

## 6. Jenkins CI
A sample `Jenkinsfile` is included. Use a Jenkins agent with Docker and curl installed, and permission to run Docker. Create a Pipeline job connected to this repository.

## 7. Kubernetes
Build the image on a machine accessible to your local cluster:
```bash
docker build -t neon-meteor-rush:latest .
kubectl apply -f k8s/deployment.yaml
kubectl get pods
kubectl get services
```
For Minikube, load the local image first:
```bash
minikube image load neon-meteor-rush:latest
kubectl apply -f k8s/deployment.yaml
minikube service neon-meteor-rush
```
For a remote cluster, push the image to a registry (Docker Hub or another registry), then change `image:` in `k8s/deployment.yaml` to your registry image name before applying.

Cleanup:
```bash
kubectl delete -f k8s/deployment.yaml
```

## Project structure
```text
neon-meteor-rush/
├── index.html
├── style.css
├── game.js
├── Dockerfile
├── docker-compose.yml
├── Jenkinsfile
├── .dockerignore
├── .gitignore
├── .github/workflows/ci.yml
└── k8s/deployment.yaml
```

## DevOps concepts demonstrated
- Docker image and container
- Nginx web server
- Docker Compose
- Container health check and restart policy
- Git and GitHub workflow
- GitHub Actions CI pipeline
- Jenkins pipeline
- Kubernetes Deployment, Service, probes and resource requests/limits

This is a learning/demo project. Kubernetes uses a local image by default; use a container registry for a remote cluster.
