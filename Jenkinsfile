pipeline {
    agent any

    tools {
        nodejs 'nodeJS_22'
    }

    options { buildDiscarder(logRotator(numToKeepStr: '5')) }

    environment {
        DOCKER_CREDENTIALS = credentials('codevertDocker')
        DOCKER_TAG = "${env.BRANCH_NAME == 'main' ? 'latest' : env.BRANCH_NAME}"
        DISCORD_WEBHOOK = credentials('discord-webhook')
    }
    
    stages {
        stage('Clean') {
            steps {
                cleanWs()
            }
        }

        stage('pull sources') {
            steps {
                git branch: '${BRANCH_NAME}',
                credentialsId: 'github_credentials',
                url: 'https://github.com/CineCare/streamAccess-frontend'
                script {
                    env.GIT_COMMIT_MSG = sh (script: 'git log -1 --pretty=%B ${GIT_COMMIT}', returnStdout: true).trim()
                }
            }
        }

        stage('install') {
            steps {
                echo 'performing install...'
                sh '''
                    npm install
                '''
            }
        }

        stage('lint') {
            steps {
                sh '''
                    npm run ci_lint || true
                    ls
                '''
            }
            post {
                always {
                    recordIssues aggregatingResults: true, enabledForFailure: true, failOnError: false, ignoreQualityGate: false, skipPublishingChecks: true, sourceDirectories: [[path: 'src']], tools: [checkStyle(pattern: 'eslint.xml')]
                }
            }
        }

        stage('test') {
            steps {
                echo 'performing test...'
                sh '''
                    npm run test:cov
                '''
            }
            post {
                always {
                    junit allowEmptyResults: true, testResults: 'test-results/test-results.xml'
                }
            }
        }

        stage('SonarQube analysis') {
            steps {
                script {
                    scannerHome = tool 'SonarQubeScanner'
                }
                withSonarQubeEnv('StreamAccessFrontSonarQube') {
                    sh "${scannerHome}/bin/sonar-scanner"
                }
            }
        }

        stage('Sonar Quality Gate') {
            steps {
                timeout(time: 10, unit: 'MINUTES') {
                    script {
                        def qg = waitForQualityGate()
                        if(qg.status == 'ERROR') {
                            unstable('Quality gate failed')
                        }
                    }
                }
            }
        }

        stage('build') {
            steps {
                echo 'performing build'
                //copy .env file from jenkins credentials to current workspace
                withCredentials([file(credentialsId: "front_env_dev", variable: 'envFile')]){
                    sh '''
                        cp "$envFile" "$WORKSPACE/.env"
                        grep -qE '^ *VITE_BACKEND_URL *= *[^ ]' "$WORKSPACE/.env" || { echo 'VITE_BACKEND_URL missing in front_env_dev'; exit 1; }
                    '''
                }
                sh '''
                    npm run build
                '''
            }
        }

        stage('build & push docker image') {
            when {
                expression { env.BRANCH_NAME == 'main' || env.BRANCH_NAME == 'dev'}
            }
            steps {
                //connect to docker hub, build image and push to registry
                sh '''
                    echo $DOCKER_CREDENTIALS_PSW | docker login localhost:5000 -u $DOCKER_CREDENTIALS_USR --password-stdin
                    docker build -t "localhost:5000/streamaccess:frontend_${DOCKER_TAG}" .
                    docker push localhost:5000/streamaccess:frontend_${DOCKER_TAG}
                '''
            }
        }

        stage('Update stack portainer') {
            when {
                expression { env.BRANCH_NAME == 'main' || env.BRANCH_NAME == 'dev'}
            }
            steps {
                //stop and restart portainer stack via api
                withCredentials([string(credentialsId: 'portainer_token', variable: 'TOKEN')]) { //set SECRET with the credential content
                    sh '''
                        curl -fsSk -o /dev/null -X POST -H "X-API-Key: ${TOKEN}" "https://127.0.0.1:9443/api/stacks/7/stop?endpointId=2" &&
                        curl -fsSk -o /dev/null -X POST -H "X-API-Key: ${TOKEN}" "https://127.0.0.1:9443/api/stacks/7/start?endpointId=2"
                    '''
                }
            }
        }
    }

    post {
        regression {
            sh "echo ${GIT_COMMIT_MSG}"
            discordSend description: "Jenkins Pipeline Build StreamAccess Frontend ${BRANCH_NAME} failed ! ☹️\n\ngit commit message :\n${GIT_COMMIT_MSG}",
            footer: "Better luck next try ?",
            link: "$BUILD_URL",
            result: currentBuild.currentResult,
            title: JOB_NAME,
            webhookURL: "${DISCORD_WEBHOOK}"
        }
        fixed {
            discordSend description: "Jenkins Pipeline Build StreamAccess Frontend ${BRANCH_NAME} succeed ! 😎\n\ngit commit message :\n${GIT_COMMIT_MSG}",
            footer: "Good job !",
            link: "$BUILD_URL",
            result: currentBuild.currentResult,
            title: JOB_NAME,
            webhookURL: "${DISCORD_WEBHOOK}"
        }
    }
}
