exports.taskAssignedEmail = ({ userName, taskTitle, projectName }) => `
  <h2>Hello ${userName},</h2>
  <p>You have been assigned a new task.</p>

  <p>
    <strong>Task:</strong> ${taskTitle}<br/>
    <strong>Project:</strong> ${projectName}
  </p>

  <p>Please login to view details.</p>
`;

exports.taskStatusEmail = ({ userName, taskTitle, status }) => `
  <h2>Hello ${userName},</h2>
  <p>The task <strong>${taskTitle}</strong> status was updated.</p>
  <p><strong>New Status:</strong> ${status}</p>
`;

exports.userInviteEmail = ({ name, email, password }) => `
  <h2>Welcome to ProManage 🚀</h2>
  <p>Hello ${name},</p>

  <p>An admin has created an account for you.</p>

  <p><strong>Email:</strong> ${email}</p>
  <p><strong>Temporary Password:</strong> ${password}</p>

  <p>Please login and change your password immediately.</p>
`;
