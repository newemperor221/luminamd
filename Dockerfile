FROM docker.io/library/nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html /usr/share/nginx/html/index.html
COPY src /usr/share/nginx/html/src
COPY demo /usr/share/nginx/html/demo
COPY tests /usr/share/nginx/html/tests

EXPOSE 80
