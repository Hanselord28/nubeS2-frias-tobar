create database if not exists frias-tobar-deposito
use frias-tobar-deposito;
create table areas (
id int auto_increment PRIMARY KEY,
nombre varchar(150) NOT NULL UNIQUE
);

create table solicitudes (
id int AUTO_INCREMENT PRIMARY KEY,
asunto varchar(150) not null,
area_id FOREIGN KEY(id) REFERENCES areas(id),
estado ENUM('pendiente', 'en_revision', 'resuelta'),
registrada_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

insert  into areas (nombre) values ('Area1'), ('Area2'), ('Area3');
insert into solicitudes (asunto, area_id, estado) values 
('asunto1', '1', 'pendiente'),
('asunto2', '2', 'pendiente'),
('asunto3', '1', 'en_revision'),
('asunto4', '3', 'en_revision'),
('asunto5', '2', 'resuelta');
