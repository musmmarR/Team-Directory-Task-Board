import { v4 as uuidv4 } from "uuid";
import { getMembers, getMemberById, createMember, updateMember, deleteMember } from "../data/store.js";

function generateAvatar(name) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function emailExists(email, excludeId = null) {
  return getMembers().some((m) => m.email === email && m.id !== excludeId);
}

export async function listMembers(req, res, next) {
  const { department, status, search } = req.query;
  let members = getMembers();

  if (department) {
    members = members.filter((m) => m.department === department);
  }

  if (status) {
    members = members.filter((m) => m.status === status);
  }

  if (search) {
    const q = search.toLowerCase();
    members = members.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q)
    );
  }

  res.status(200).json({
    success: true,
    count: members.length,
    data: members,
  });
}

export async function getMember(req, res, next) {
  const member = getMemberById(req.params.id);

  if (!member) {
    return res.status(404).json({
      success: false,
      message: "Member not found",
    });
  }

  res.status(200).json({
    success: true,
    data: member,
  });
}

export async function createNewMember(req, res, next) {
  const { name, role, department, email, status = "active" } = req.body;

  // Check for duplicate email
  if (emailExists(email)) {
    return res.status(409).json({
      success: false,
      message: "A member with this email already exists",
    });
  }

  const newMember = {
    id: uuidv4(),
    name,
    role,
    department,
    email,
    avatar: generateAvatar(name),
    status,
    joinedAt: new Date().toISOString(),
    tasks: [],
  };

  const created = createMember(newMember);

  res.status(201).json({
    success: true,
    data: created,
    message: "Member created successfully",
  });
}

export async function updateMemberFull(req, res, next) {
  const member = getMemberById(req.params.id);

  if (!member) {
    return res.status(404).json({
      success: false,
      message: "Member not found",
    });
  }

  // Check duplicate email (exclude current member)
  if (req.body.email && emailExists(req.body.email, req.params.id)) {
    return res.status(409).json({
      success: false,
      message: "Email is already in use by another member",
    });
  }

  // Strip protected fields
  const { id: _, joinedAt, tasks, ...allowedUpdates } = req.body;

  // Update avatar if name changes
  if (allowedUpdates.name) {
    allowedUpdates.avatar = generateAvatar(allowedUpdates.name);
  }

  const updated = updateMember(req.params.id, allowedUpdates);

  res.status(200).json({
    success: true,
    data: updated,
    message: "Member updated successfully",
  });
}

export async function updateMemberPartial(req, res, next) {
  const member = getMemberById(req.params.id);

  if (!member) {
    return res.status(404).json({
      success: false,
      message: "Member not found",
    });
  }

  // Check duplicate email (exclude current member)
  if (req.body.email && emailExists(req.body.email, req.params.id)) {
    return res.status(409).json({
      success: false,
      message: "Email is already in use by another member",
    });
  }

  // Strip protected fields
  const { id: _, joinedAt, tasks, ...allowedUpdates } = req.body;

  // Update avatar if name is provided
  if (allowedUpdates.name) {
    allowedUpdates.avatar = generateAvatar(allowedUpdates.name);
  }

  const updated = updateMember(req.params.id, allowedUpdates);

  res.status(200).json({
    success: true,
    data: updated,
    message: "Member updated successfully",
  });
}

export async function deleteMemberById(req, res, next) {
  const deleted = deleteMember(req.params.id);

  if (!deleted) {
    return res.status(404).json({
      success: false,
      message: "Member not found",
    });
  }

  res.status(200).json({
    success: true,
    message: "Member deleted successfully",
  });
}
