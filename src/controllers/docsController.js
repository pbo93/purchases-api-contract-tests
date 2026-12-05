const { Router } = require('express');
const swaggerUi = require('swagger-ui-express');
const spec = require('../docs/swagger.json');

const router = Router();

router.get('/docs.json', (req, res) => res.json(spec));
router.use('/docs', swaggerUi.serve);
router.get('/docs', swaggerUi.setup(spec));

module.exports = router;
