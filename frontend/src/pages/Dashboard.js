const Dashboard = () => {
  const stats = [
    { title: 'Projects', value: 0 },
    { title: 'Tasks', value: 0 },
    { title: 'Members', value: 0 },
    { title: 'Notifications', value: 0 }
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {stats.map((s, i) => (
          <Stat key={i} title={s.title} value={s.value} />
        ))}
      </div>
    </div>
  )
}

const Stat = ({ title, value }) => (
  <div className="bg-white p-6 rounded-lg shadow">
    <p className="text-sm text-gray-500">{title}</p>
    <p className="text-3xl font-bold mt-2">{value}</p>
  </div>
)

export default Dashboard
