# Shared H2 database server so both Resource replicas see the same data.
FROM eclipse-temurin:17-jre
ARG H2_VERSION=2.3.232
ADD https://repo1.maven.org/maven2/com/h2database/h2/${H2_VERSION}/h2-${H2_VERSION}.jar /opt/h2.jar
RUN useradd --system --uid 1001 h2 && mkdir /data && chown h2 /data /opt/h2.jar
USER h2
VOLUME /data
EXPOSE 9092
CMD ["java", "-Xmx128m", "-cp", "/opt/h2.jar", "org.h2.tools.Server", "-tcp", "-tcpAllowOthers", "-ifNotExists", "-baseDir", "/data", "-tcpPort", "9092"]
