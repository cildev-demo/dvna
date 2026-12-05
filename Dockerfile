# Damn Vulnerable NodeJS Application

FROM node:carbon
LABEL MAINTAINER "Subash SN"

# Build native modules (bcrypt, libxmljs) from source against the headers in
# the image, so npm needs neither prebuilt downloads nor nodejs.org headers.
ENV npm_config_build_from_source=true npm_config_nodedir=/usr/local

WORKDIR /app

COPY --chown=node:node . .

RUN chmod +x /app/entrypoint.sh && chown node:node /app

USER node

RUN npm install

CMD ["bash", "/app/entrypoint.sh"]
