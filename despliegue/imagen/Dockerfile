FROM node:20-alpine

WORKDIR ../../fuente/servicio/

COPY package*.json ./

RUN npm install ci --omit=dev

COPY fuente/servicio/iniciar.js ./

EXPOSE 6318

CMD ["node", "iniciar.js"]
