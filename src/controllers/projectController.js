const Project = require("../models/Project");

const createProject = async (req, res) => {
  const { name, description } = req.body;

  try {
    const project = await Project.create({
      name,
      description,
      organization: req.user.organizationId,
      createdBy: req.user.id
    });

    res.status(201).json(project);
  } catch (err) {
    console.error("Create project error:", err.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

const getProjects = async (req, res) => {
  try {
    const orgId = req.user?.organizationId || req.organizationId;
    const projects = await Project.find({ organization: orgId });
    res.json(projects);
  } catch (err) {
    console.error("Get projects error:", err.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { createProject, getProjects };
