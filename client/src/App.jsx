import { useEffect, useState, useCallback } from 'react';
import {
  GraduationCap,
  Users,
  UserCheck,
  Award,
  Building2,
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  RefreshCw,
} from 'lucide-react';

const DEPARTMENTS = [
  'Computer Science',
  'Data Science',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Business Administration',
  'Mathematics',
];

const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Graduate'];
const STATUSES = ['Active', 'Inactive', 'Graduated', 'On Leave'];

const EMPTY_FORM = {
  student_id: '',
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  department: 'Computer Science',
  year_of_study: '1st Year',
  gpa: '3.50',
  status: 'Active',
  enrollment_date: new Date().toISOString().split('T')[0],
};

function getStatusClass(status) {
  switch (status) {
    case 'Active':
      return 'badge badge-active';
    case 'Graduated':
      return 'badge badge-graduated';
    case 'On Leave':
      return 'badge badge-on-leave';
    default:
      return 'badge badge-inactive';
  }
}

export default function App() {
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState({ total: 0, active: 0, avgGpa: 0, departments: 0 });
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('q', search.trim());
      if (departmentFilter !== 'All') params.set('department', departmentFilter);
      if (statusFilter !== 'All') params.set('status', statusFilter);

      const [studentsRes, statsRes] = await Promise.all([
        fetch(`/api/students?${params.toString()}`),
        fetch('/api/students/stats'),
      ]);

      if (!studentsRes.ok) throw new Error('Failed to load students from server');
      if (!statsRes.ok) throw new Error('Failed to load statistics');

      const [studentsData, statsData] = await Promise.all([
        studentsRes.json(),
        statsRes.json(),
      ]);

      setStudents(studentsData);
      setStats(statsData);
    } catch (err) {
      setError(err.message || 'Unable to connect to backend API');
    } finally {
      setLoading(false);
    }
  }, [search, departmentFilter, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchData();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchData]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (student) => {
    setEditingId(student.id);
    setForm({
      student_id: student.student_id,
      first_name: student.first_name,
      last_name: student.last_name,
      email: student.email,
      phone: student.phone || '',
      department: student.department,
      year_of_study: student.year_of_study,
      gpa: String(student.gpa ?? ''),
      status: student.status,
      enrollment_date: student.enrollment_date
        ? String(student.enrollment_date).split('T')[0]
        : '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const url = editingId ? `/api/students/${editingId}` : '/api/students';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save student');
      }

      setModalOpen(false);
      fetchData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (student) => {
    if (!window.confirm(`Delete ${student.first_name} ${student.last_name} (${student.student_id})?`)) {
      return;
    }
    try {
      const res = await fetch(`/api/students/${student.id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to delete student');
      }
      fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">
            <GraduationCap size={22} />
          </div>
          <div>
            <h1>EduTrack</h1>
            <p>Student Management System</p>
          </div>
        </div>
        <button className="btn btn-primary" onClick={openAddModal}>
          <Plus size={16} />
          Add Student
        </button>
      </header>

      <main className="main-content">
        {error && (
          <div className="alert-banner" role="alert">
            <span>{error}</span>
            <button className="btn-icon" onClick={() => setError('')} aria-label="Dismiss error">
              <X size={16} />
            </button>
          </div>
        )}

        <section className="stats-grid" aria-label="Summary statistics">
          <div className="stat-card">
            <div>
              <div className="stat-label">Total Students</div>
              <div className="stat-value">{stats.total}</div>
            </div>
            <div className="stat-icon">
              <Users size={20} />
            </div>
          </div>
          <div className="stat-card">
            <div>
              <div className="stat-label">Active Students</div>
              <div className="stat-value">{stats.active}</div>
            </div>
            <div className="stat-icon">
              <UserCheck size={20} />
            </div>
          </div>
          <div className="stat-card">
            <div>
              <div className="stat-label">Average GPA</div>
              <div className="stat-value">{Number(stats.avgGpa || 0).toFixed(2)}</div>
            </div>
            <div className="stat-icon">
              <Award size={20} />
            </div>
          </div>
          <div className="stat-card">
            <div>
              <div className="stat-label">Departments</div>
              <div className="stat-value">{stats.departments}</div>
            </div>
            <div className="stat-icon">
              <Building2 size={20} />
            </div>
          </div>
        </section>

        <section className="toolbar" aria-label="Search and filters">
          <div className="search-group">
            <div className="input-wrap">
              <Search size={16} className="input-icon" />
              <input
                type="text"
                className="input input-with-icon"
                placeholder="Search by ID, name, email, or department..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="select filter-select"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              aria-label="Filter by department"
            >
              <option value="All">All Departments</option>
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>

            <select
              className="select filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
            >
              <option value="All">All Statuses</option>
              {STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <button className="btn btn-secondary" onClick={fetchData} title="Refresh list">
            <RefreshCw size={15} />
            Refresh
          </button>
        </section>

        <section className="table-card">
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Name & Email</th>
                  <th>Department</th>
                  <th>Year</th>
                  <th>GPA</th>
                  <th>Status</th>
                  <th>Enrolled</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="8" className="empty-state">
                      Loading students...
                    </td>
                  </tr>
                ) : students.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="empty-state">
                      No students found. Try adjusting your search or add a new student.
                    </td>
                  </tr>
                ) : (
                  students.map((student) => (
                    <tr key={student.id}>
                      <td>
                        <strong>{student.student_id}</strong>
                      </td>
                      <td>
                        <div className="student-name">
                          {student.first_name} {student.last_name}
                        </div>
                        <div className="student-email">{student.email}</div>
                      </td>
                      <td>{student.department}</td>
                      <td>{student.year_of_study}</td>
                      <td>{Number(student.gpa || 0).toFixed(2)}</td>
                      <td>
                        <span className={getStatusClass(student.status)}>{student.status}</span>
                      </td>
                      <td>
                        {student.enrollment_date
                          ? String(student.enrollment_date).split('T')[0]
                          : '—'}
                      </td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <button
                          className="btn-icon"
                          onClick={() => openEditModal(student)}
                          title="Edit student"
                          aria-label={`Edit ${student.first_name}`}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          className="btn-icon danger"
                          onClick={() => handleDelete(student)}
                          title="Delete student"
                          aria-label={`Delete ${student.first_name}`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="modal-header">
              <h2>{editingId ? 'Edit Student' : 'Add New Student'}</h2>
              <button className="btn-icon" onClick={() => setModalOpen(false)} aria-label="Close modal">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-field">
                    <label htmlFor="student_id">Student ID *</label>
                    <input
                      id="student_id"
                      className="input"
                      required
                      placeholder="e.g. STU-1006"
                      value={form.student_id}
                      onChange={(e) => setForm({ ...form, student_id: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="enrollment_date">Enrollment Date *</label>
                    <input
                      id="enrollment_date"
                      type="date"
                      className="input"
                      required
                      value={form.enrollment_date}
                      onChange={(e) => setForm({ ...form, enrollment_date: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="first_name">First Name *</label>
                    <input
                      id="first_name"
                      className="input"
                      required
                      value={form.first_name}
                      onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="last_name">Last Name *</label>
                    <input
                      id="last_name"
                      className="input"
                      required
                      value={form.last_name}
                      onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="email">Email *</label>
                    <input
                      id="email"
                      type="email"
                      className="input"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="phone">Phone</label>
                    <input
                      id="phone"
                      className="input"
                      placeholder="+1-555-0100"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="department">Department *</label>
                    <select
                      id="department"
                      className="select"
                      value={form.department}
                      onChange={(e) => setForm({ ...form, department: e.target.value })}
                    >
                      {DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-field">
                    <label htmlFor="year_of_study">Year of Study *</label>
                    <select
                      id="year_of_study"
                      className="select"
                      value={form.year_of_study}
                      onChange={(e) => setForm({ ...form, year_of_study: e.target.value })}
                    >
                      {YEARS.map((yr) => (
                        <option key={yr} value={yr}>
                          {yr}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-field">
                    <label htmlFor="gpa">GPA (0.00 - 4.00)</label>
                    <input
                      id="gpa"
                      type="number"
                      step="0.01"
                      min="0"
                      max="4"
                      className="input"
                      value={form.gpa}
                      onChange={(e) => setForm({ ...form, gpa: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="status">Status *</label>
                    <select
                      id="status"
                      className="select"
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}
                    >
                      {STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Saving...' : editingId ? 'Update Student' : 'Create Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

