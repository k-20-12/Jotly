import { useEffect, useState } from "react";
import axiosInstance from "../utils/axiosInstance";

const Dashboard = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      const res = await axiosInstance.get("/dashboard-stats");
      setStats(res.data);
    };

    fetchStats();
  }, []);

  if (!stats) return <p>Loading...</p>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Productivity Dashboard</h1>

      <p>Total Notes: {stats.totalNotes}</p>

      <h2 className="mt-4 font-semibold">Most Used Tags</h2>
      {stats.mostUsedTags.map(([tag, count]) => (
        <p key={tag}>{tag}: {count}</p>
      ))}

      <h2 className="mt-4 font-semibold">Recent Notes</h2>
      {stats.recentNotes.map((note) => (
        <p key={note._id}>{note.title}</p>
      ))}
    </div>
  );
};

export default Dashboard;