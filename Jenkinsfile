pipeline {
  agent any
  stages {
    stage('Checkout') {
      steps { checkout scm }
    }
    stage('Validate source') {
      steps {
        sh 'test -s index.html && test -s style.css && test -s game.js'
      }
    }
    stage('Build Docker image') {
      steps {
        sh 'docker build -t neon-meteor-rush:jenkins .'
      }
    }
    stage('Smoke test') {
      steps {
        sh '''
          docker rm -f neon-game-test || true
          docker run -d --name neon-game-test -p 8081:80 neon-meteor-rush:jenkins
          sleep 3
          curl --fail http://localhost:8081/
          docker rm -f neon-game-test
        '''
      }
    }
  }
  post {
    always { echo 'Neon Meteor Rush pipeline finished.' }
  }
}
