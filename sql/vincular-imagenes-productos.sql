START TRANSACTION;

UPDATE productos SET prod_imagen = '/uploads/laptop-hp15.jpg' WHERE prod_codigo = 'PROD001';
UPDATE productos SET prod_imagen = '/uploads/mouse-m170.jpg' WHERE prod_codigo = 'PROD002';
UPDATE productos SET prod_imagen = '/uploads/teclado-k120.jpg' WHERE prod_codigo = 'PROD003';
UPDATE productos SET prod_imagen = '/uploads/monitor-samsung24.jpg' WHERE prod_codigo = 'PROD004';
UPDATE productos SET prod_imagen = '/uploads/impresora-epson-l3250.jpg' WHERE prod_codigo = 'PROD005';
UPDATE productos SET prod_imagen = '/uploads/ssd-kingston-1tb.jpg' WHERE prod_codigo = 'PROD006';
UPDATE productos SET prod_imagen = '/uploads/ram-ddr4-8gb.jpg' WHERE prod_codigo = 'PROD007';
UPDATE productos SET prod_imagen = '/uploads/audifonos-bt.jpg' WHERE prod_codigo = 'PROD008';
UPDATE productos SET prod_imagen = '/uploads/webcam-c920.jpg' WHERE prod_codigo = 'PROD009';
UPDATE productos SET prod_imagen = '/uploads/router-tp-link-ac1200.jpg' WHERE prod_codigo = 'PROD010';

COMMIT;