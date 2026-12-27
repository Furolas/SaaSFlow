pipeline {
    agent { label 'windows' }
    options {
        skipDefaultCheckout()
        disableConcurrentBuilds()
        timeout(time: 40, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '20', artifactNumToKeepStr: '10'))
    }
    triggers {
        pollSCM('H/2 * * * *')
    }
    stages {
        stage('Checkout') {
            steps {
                deleteDir()
                checkout scm
            }
        }
        stage('Environment Check') {
            steps {
                dir('server') {
                    powershell '''
                        $ErrorActionPreference = 'Stop'
                        $release = Get-Content (Join-Path $env:JAVA_HOME 'release')
                        if (-not ($release -match '^JAVA_VERSION="25([.+-]|")')) { throw 'Configure JAVA_HOME with JDK 25' }
                        & (Join-Path $env:JAVA_HOME 'bin/javac.exe') -version
                        if ($LASTEXITCODE) { exit $LASTEXITCODE }
                        & ./mvnw.cmd -v
                        if ($LASTEXITCODE) { exit $LASTEXITCODE }
                        node --version
                        if ($LASTEXITCODE) { exit $LASTEXITCODE }
                        node -e "const [major,minor]=process.versions.node.split('.').map(Number);process.exit((major===20 && minor>=19 || major===22 && minor>=12 || major>22) ? 0 : 1)"
                        if ($LASTEXITCODE) { throw 'Vite requires Node 20.19+ on 20.x, or Node 22.12+' }
                        npm.cmd --version
                        exit $LASTEXITCODE
                    '''
                }
            }
        }
        stage('Build') {
            steps {
                dir('client') {
                    bat 'call npm.cmd ci'
                    bat 'call npm.cmd run build'
                }
                dir('server') { bat 'call mvnw.cmd -B -ntp clean package -DskipTests' }
            }
        }
        stage('Unit Test') {
            steps {
                script { env.TESTS_STARTED = 'true' }
                dir('server') {
                    bat 'call mvnw.cmd -B -ntp jacoco:prepare-agent@record-backend-coverage surefire:test -DfailIfNoTests=true'
                }
            }
        }
        stage('Integration Test') {
            steps {
                dir('server') {
                    bat 'call mvnw.cmd -B -ntp jacoco:prepare-agent@record-backend-coverage failsafe:integration-test failsafe:verify -DfailIfNoTests=true'
                    powershell "Rename-Item -LiteralPath target/failsafe-reports -NewName integration-reports -ErrorAction Stop"
                }
            }
        }
        stage('E2E Test') {
            steps {
                dir('server') {
                    bat 'call mvnw.cmd -B -ntp -Pe2e -Dit.test=*E2E -DfailIfNoTests=true -Dfailsafe.failIfNoSpecifiedTests=true -De2e.headless=true jacoco:prepare-agent@record-backend-coverage failsafe:integration-test failsafe:verify'
                }
            }
        }
        stage('JaCoCo Coverage') {
            steps {
                dir('server') {
                    bat 'call mvnw.cmd -B -ntp jacoco:report@combined-backend-report'
                    powershell '''
                        foreach ($file in 'index.html','jacoco.xml','jacoco.csv') {
                            if (!(Test-Path "target/site/jacoco/$file" -PathType Leaf)) { throw "Missing coverage report: $file" }
                        }
                    '''
                }
                archiveArtifacts artifacts: 'server/target/site/jacoco/**', fingerprint: true
            }
        }
        stage('Test Report') {
            steps {
                script {
                    def results = junit 'server/target/*-reports/TEST-*.xml'
                    env.RESULTS_PUBLISHED = 'true'
                    if (results.totalCount < 95 || results.skipCount || results.failCount) {
                        error "Incomplete or unsuccessful test suite: ${results.totalCount} tests, ${results.skipCount} skipped, ${results.failCount} failed"
                    }
                }
            }
        }
    }
    post {
        unsuccessful {
            script {
                if (env.TESTS_STARTED == 'true' && env.RESULTS_PUBLISHED != 'true') {
                    junit testResults: 'server/target/*-reports/TEST-*.xml', allowEmptyResults: true
                }
            }
        }
        always {
            archiveArtifacts artifacts: 'server/target/*-reports/**', allowEmptyArchive: true
        }
    }
}
