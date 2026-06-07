const express = require("express");
const router = express.Router();
const { runPipeline } = require("../services/pipelineService");

/**
 * @swagger
 * tags:
 *   name: Pipeline
 *   description: Automated outreach pipeline APIs
 */

/**
 * @swagger
 * /api/pipeline/run:
 *   post:
 *     summary: Run automated outreach pipeline
 *     description: Takes one company domain as input and runs company discovery, decision-maker discovery, email resolution, and optional email sending.
 *     tags:
 *       - Pipeline
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - domain
 *             properties:
 *               domain:
 *                 type: string
 *                 example: stripe.com
 *               sendEmails:
 *                 type: boolean
 *                 example: false
 *                 description: If true, emails are sent after the safety checkpoint.
 *     responses:
 *       200:
 *         description: Pipeline executed successfully
 *       400:
 *         description: Company domain is missing
 *       500:
 *         description: Internal server error
 */
router.post("/run", async (req, res) => {
  try {
    const { domain, sendEmails } = req.body;

    if (!domain) {
      return res.status(400).json({
        success: false,
        message: "Company domain is required",
      });
    }

    const result = await runPipeline(domain, sendEmails, req.io);

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Pipeline error:", error.message);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;