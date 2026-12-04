const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'local-development-secret-change-me';
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'member'], default: 'member' }
}, { timestamps: true });
const projectSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, trim: true, maxlength: 1000, default: '' },
  deadline: { type: Date, default: null },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true });
const taskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 160 },
  description: { type: String, trim: true, maxlength: 2000, default: '' },
  status: { type: String, enum: ['todo', 'inprogress', 'done'], default: 'todo' },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  dueDate: { type: Date, default: null },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  assignee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });
const activitySchema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  task: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', default: null },
  actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String, required: true, maxlength: 300 }
}, { timestamps: true });
const User = mongoose.model('User', userSchema);
const Project = mongoose.model('Project', projectSchema);
const Task = mongoose.model('Task', taskSchema);
const Activity = mongoose.model('Activity', activitySchema);

const asyncRoute = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
const requireAuth = asyncRoute(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return res.status(401).json({ message: 'Please sign in to continue.' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = await User.findById(payload.id).select('-password');
    if (!req.user) return res.status(401).json({ message: 'Your account was not found. Please sign in again.' });
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Your session is invalid or expired. Please sign in again.' });
  }
});
const requireAdmin = (req, res, next) => req.user.role === 'admin'
  ? next() : res.status(403).json({ message: 'Administrator access is required.' });
const getProject = async (id, user) => {
  if (!mongoose.isValidObjectId(id)) return null;
  const project = await Project.findById(id);
  return project && (project.owner.equals(user._id) || project.members.some((id) => id.equals(user._id))) ? project : null;
};
const recordActivity = (project, actor, message, task = null) => Activity.create({ project, actor, message, task });

app.get('/api/health', (req, res) => res.json({ ok: true, database: mongoose.connection.readyState === 1 ? 'connected' : 'connecting', app: 'ToggleNest' }));
app.post('/api/auth/register', asyncRoute(async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name?.trim() || !email?.trim() || typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({ message: 'Name, email, and a password of at least 8 characters are required.' });
  }
  const normalizedEmail = email.trim().toLowerCase();
  if (await User.exists({ email: normalizedEmail })) return res.status(409).json({ message: 'An account with that email already exists.' });
  // The first account in a fresh database is the administrator; later registrations are members.
  const role = (await User.countDocuments()) === 0 ? 'admin' : 'member';
  const user = await User.create({ name: name.trim(), email: normalizedEmail, password: await bcrypt.hash(password, 12), role });
  const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });
  res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
}));
app.post('/api/auth/login', asyncRoute(async (req, res) => {
  const { email, password } = req.body || {};
  const user = await User.findOne({ email: String(email || '').trim().toLowerCase() });
  if (!user || typeof password !== 'string' || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ message: 'Email or password is incorrect.' });
  const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
}));
app.get('/api/auth/me', requireAuth, (req, res) => res.json({ user: req.user }));

app.get('/api/users', requireAuth, asyncRoute(async (req, res) => {
  const users = await User.find().select('name email role').sort({ name: 1 });
  res.json(users.map((u) => ({ id: u._id, name: u.name, email: u.email, role: u.role })));
}));
app.get('/api/projects', requireAuth, asyncRoute(async (req, res) => {
  const projects = await Project.find({ $or: [{ owner: req.user._id }, { members: req.user._id }] }).sort({ updatedAt: -1 });
  res.json(projects);
}));
app.post('/api/projects', requireAuth, asyncRoute(async (req, res) => {
  const { name, description = '', deadline } = req.body || {};
  if (!name?.trim()) return res.status(400).json({ message: 'Project name is required.' });
  const project = await Project.create({ name: name.trim(), description, deadline: deadline || null, owner: req.user._id, members: [req.user._id] });
  await recordActivity(project._id, req.user._id, `created project “${project.name}”`);
  res.status(201).json(project);
}));
app.get('/api/projects/:projectId', requireAuth, asyncRoute(async (req, res) => {
  const project = await getProject(req.params.projectId, req.user);
  if (!project) return res.status(404).json({ message: 'Project not found.' });
  res.json(project);
}));
app.patch('/api/projects/:projectId', requireAuth, asyncRoute(async (req, res) => {
  const project = await getProject(req.params.projectId, req.user);
  if (!project) return res.status(404).json({ message: 'Project not found.' });
  if (!project.owner.equals(req.user._id) && req.user.role !== 'admin') return res.status(403).json({ message: 'Only the project owner can edit this project.' });
  for (const key of ['name', 'description', 'deadline']) if (req.body[key] !== undefined) project[key] = req.body[key] || (key === 'deadline' ? null : '');
  await project.save();
  res.json(project);
}));
app.post('/api/projects/:projectId/members', requireAuth, asyncRoute(async (req, res) => {
  const project = await getProject(req.params.projectId, req.user);
  if (!project) return res.status(404).json({ message: 'Project not found.' });
  if (!project.owner.equals(req.user._id) && req.user.role !== 'admin') return res.status(403).json({ message: 'Only the project owner can add members.' });
  const member = await User.findById(req.body.userId).select('name email');
  if (!member) return res.status(404).json({ message: 'Team member not found.' });
  if (!project.members.some((id) => id.equals(member._id))) project.members.push(member._id);
  await project.save();
  await recordActivity(project._id, req.user._id, `added ${member.name} to the project`);
  res.json({ message: 'Team member added.', project });
}));
app.delete('/api/projects/:projectId', requireAuth, asyncRoute(async (req, res) => {
  const project = await getProject(req.params.projectId, req.user);
  if (!project) return res.status(404).json({ message: 'Project not found.' });
  if (!project.owner.equals(req.user._id) && req.user.role !== 'admin') return res.status(403).json({ message: 'Only the project owner can delete this project.' });
  await Promise.all([Task.deleteMany({ project: project._id }), Activity.deleteMany({ project: project._id }), project.deleteOne()]);
  res.json({ message: 'Project deleted.' });
}));
app.get('/api/projects/:projectId/tasks', requireAuth, asyncRoute(async (req, res) => {
  const project = await getProject(req.params.projectId, req.user);
  if (!project) return res.status(404).json({ message: 'Project not found.' });
  const tasks = await Task.find({ project: project._id }).populate('assignee', 'name email').populate('createdBy', 'name').sort({ createdAt: -1 });
  res.json(tasks);
}));
app.post('/api/projects/:projectId/tasks', requireAuth, asyncRoute(async (req, res) => {
  const project = await getProject(req.params.projectId, req.user);
  if (!project) return res.status(404).json({ message: 'Project not found.' });
  const { title, description = '', priority = 'medium', dueDate = null, assignee = null } = req.body || {};
  if (!title?.trim()) return res.status(400).json({ message: 'Task title is required.' });
  if (!['low', 'medium', 'high'].includes(priority)) return res.status(400).json({ message: 'Choose a valid priority.' });
  if (assignee && !project.members.some((id) => id.equals(assignee))) return res.status(400).json({ message: 'Assignee must be a member of this project.' });
  const task = await Task.create({ title: title.trim(), description, priority, dueDate: dueDate || null, project: project._id, assignee: assignee || null, createdBy: req.user._id });
  await recordActivity(project._id, req.user._id, `created task “${task.title}”`, task._id);
  res.status(201).json(await task.populate('assignee', 'name email'));
}));
app.patch('/api/tasks/:taskId', requireAuth, asyncRoute(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.taskId)) return res.status(404).json({ message: 'Task not found.' });
  const task = await Task.findById(req.params.taskId);
  if (!task) return res.status(404).json({ message: 'Task not found.' });
  const project = await getProject(task.project, req.user);
  if (!project) return res.status(404).json({ message: 'Task not found.' });
  const allowed = ['title', 'description', 'status', 'priority', 'dueDate', 'assignee'];
  for (const key of allowed) if (req.body[key] !== undefined) task[key] = req.body[key] || (['dueDate', 'assignee'].includes(key) ? null : '');
  if (req.body.status && !['todo', 'inprogress', 'done'].includes(req.body.status)) return res.status(400).json({ message: 'Choose a valid task status.' });
  if (req.body.priority && !['low', 'medium', 'high'].includes(req.body.priority)) return res.status(400).json({ message: 'Choose a valid priority.' });
  if (task.assignee && !project.members.some((id) => id.equals(task.assignee))) return res.status(400).json({ message: 'Assignee must be a member of this project.' });
  await task.save();
  if (req.body.status) await recordActivity(project._id, req.user._id, `moved “${task.title}” to ${task.status === 'todo' ? 'To do' : task.status === 'inprogress' ? 'In progress' : 'Done'}`, task._id);
  else await recordActivity(project._id, req.user._id, `updated task “${task.title}”`, task._id);
  res.json(await task.populate('assignee', 'name email'));
}));
app.delete('/api/tasks/:taskId', requireAuth, asyncRoute(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.taskId)) return res.status(404).json({ message: 'Task not found.' });
  const task = await Task.findById(req.params.taskId);
  if (!task || !(await getProject(task.project, req.user))) return res.status(404).json({ message: 'Task not found.' });
  await recordActivity(task.project, req.user._id, `deleted task “${task.title}”`, task._id);
  await task.deleteOne();
  res.json({ message: 'Task deleted.' });
}));
app.get('/api/projects/:projectId/activity', requireAuth, asyncRoute(async (req, res) => {
  const project = await getProject(req.params.projectId, req.user);
  if (!project) return res.status(404).json({ message: 'Project not found.' });
  res.json(await Activity.find({ project: project._id }).populate('actor', 'name').sort({ createdAt: -1 }).limit(50));
}));
app.use((req, res) => res.status(404).json({ message: 'Route not found.' }));
app.use((error, req, res, next) => {
  console.error(error);
  if (error.code === 11000) return res.status(409).json({ message: 'That email is already registered.' });
  if (error.name === 'ValidationError' || error.name === 'CastError') return res.status(400).json({ message: error.message });
  res.status(500).json({ message: 'Something went wrong. Please try again.' });
});

// Start listening even if MongoDB is temporarily unavailable; the process stays alive and reconnects.
mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/togglenest')
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch((error) => console.error(`⚠️ MongoDB connection failed: ${error.message}. Check MONGODB_URI in .env.`));
mongoose.connection.on('error', (error) => console.error(`MongoDB connection error: ${error.message}`));
mongoose.connection.on('disconnected', () => console.warn('MongoDB disconnected; retrying automatically.'));
app.listen(PORT, () => console.log(`🚀 ToggleNest API listening at http://localhost:${PORT}`));
