function idOf(value) {
  return String(value?._id || value || "");
}

export function canManageMaterials(group, subjectName, userId) {
  if (!group || !subjectName || !userId) return false;
  const subject = group.subjects?.find(item => item.name === subjectName);
  if (!subject) return false;
  const user = idOf(userId);
  return idOf(group.owner) === user || idOf(subject.lead) === user;
}
