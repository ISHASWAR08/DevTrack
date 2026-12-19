const { Router } = require('express');
const {
  createIssue, listIssues, getIssue, updateIssue, deleteIssue,
} = require('../controllers/issue.controller');
const { protect } = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');
const {
  createIssueRules, updateIssueRules, issueIdRule, listIssuesRules,
} = require('../validators/issue.validators');

const router = Router();

router.use(protect);

router.post('/', createIssueRules, validate, createIssue);
router.get('/', listIssuesRules, validate, listIssues);
router.get('/:id', issueIdRule, validate, getIssue);
router.patch('/:id', issueIdRule, updateIssueRules, validate, updateIssue);
router.delete('/:id', issueIdRule, validate, deleteIssue);

module.exports = router;