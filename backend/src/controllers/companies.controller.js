const companiesService = require('../services/companies.service');

/**
 * Create new company
 */
async function create(req, res, next) {
  try {
    const { name, logo_url, website, description } = req.body;

    const company = await companiesService.createCompany({
      name,
      logo_url,
      website,
      description,
      owner_id: req.user.id
    });

    res.status(201).json({ message: 'Company created successfully', company });
  } catch (err) {
    next(err);
  }
}

/**
 * Get all companies
 */
async function getAll(req, res, next) {
  try {
    const companies = await companiesService.getAllCompanies();
    res.json(companies);
  } catch (err) {
    next(err);
  }
}

/**
 * Get company by ID with open jobs
 */
async function getById(req, res, next) {
  try {
    const company = await companiesService.getCompanyById(req.params.id);
    if (!company) {
      return res.status(404).json({ error: 'Company not found' });
    }
    res.json(company);
  } catch (err) {
    next(err);
  }
}

/**
 * Update company
 */
async function update(req, res, next) {
  try {
    const { name, logo_url, website, description } = req.body;
    const company = await companiesService.updateCompany(
      req.params.id,
      req.user.id,
      req.user.role,
      { name, logo_url, website, description }
    );
    res.json({ message: 'Company updated successfully', company });
  } catch (err) {
    next(err);
  }
}

module.exports = { create, getAll, getById, update };
