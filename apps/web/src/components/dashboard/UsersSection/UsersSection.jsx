import "./UsersSection.css";

function UsersSection() {
  return (
    <div className="users-section">
      <div className="users-card">
        <div className="users-card-header">
          <span className="users-title">Users</span>
          <span className="tap-manage">Tap to manage</span>
        </div>
        <div className="users-sub">Home</div>
        <div className="users-avatars-row">
          <div className="user-avatar-circle avatar-green">A</div>
          <div className="user-avatar-circle avatar-blue">B</div>
          <div className="user-avatar-circle avatar-orange">C</div>
          <span className="users-count">6 Users</span>
        </div>
      </div>

      <div className="hierarchy-card">
        <div className="hierarchy-avatar">
          <img
            src="https://i.pravatar.cc/50?img=11"
            alt="user"
            className="hierarchy-img"
          />
        </div>
        <div className="hierarchy-info">
          <div className="hierarchy-title">ABCD Hierarchy List</div>
          <div className="hierarchy-sub">Device shared by the User to this Account</div>
        </div>
        <div className="hierarchy-arrow">›</div>
      </div>
    </div>
  );
}

export default UsersSection;
