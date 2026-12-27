FROM eclipse-temurin:25-jdk-noble AS build
WORKDIR /build
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
RUN sed -i 's/\r$//' mvnw && chmod +x mvnw
COPY src/main/ src/main/
RUN ./mvnw -B -ntp -DskipTests package && cp target/*.jar /build/app.jar

FROM eclipse-temurin:25-jre-noble
WORKDIR /app
COPY --from=build /build/app.jar /app/app.jar
USER 10001:10001
ENV SPRING_PROFILES_ACTIVE=prod
EXPOSE 10000
ENTRYPOINT ["java","-Xms64m","-Xmx224m","-XX:+UseSerialGC","-Xss512k","-XX:ReservedCodeCacheSize=48m","-jar","/app/app.jar"]
