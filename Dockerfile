FROM node:22-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev
COPY server.js ./
RUN mkdir -p /app/public
COPY *.html /app/public/
COPY styles.css /app/public/styles.css
COPY app.js /app/public/app.js
ENV PORT=3000
EXPOSE 3000
CMD ["npm","start"]
