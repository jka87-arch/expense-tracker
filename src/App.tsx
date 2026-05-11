import { useEffect, useState } from "react";
import "./App.css";
import { supabase } from "./supabaseClient";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
} from "chart.js";
import { Pie, Line } from "react-chartjs-2";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title
);

type Expense = {
  id: number;
  title: string;
  amount: number;
  category: string;
  created_at: string;
};

function App() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [searchTerm, setSearchTerm] = useState("");

  // Task 1: Fetch expenses from Supabase
  const fetchExpenses = async () => {
    const { data, error } = await supabase
      .from("expenses")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      console.log("Error fetching data:", error);
    } else {
      setExpenses(data || []);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  // Task 2: Add Expense
  const addExpense = async () => {
    if (!title || !amount) return;
    const { error } = await supabase.from("expenses").insert([
      {
        title,
        amount: Number(amount),
        category,
      },
    ]);
    if (error) {
      console.log("Error adding expense:", error);
    } else {
      setTitle("");
      setAmount("");
      setCategory("Food");
      fetchExpenses();
    }
  };

  // Task 3: Delete Expense
  const deleteExpense = async (id: number) => {
    const { error } = await supabase.from("expenses").delete().eq("id", id);
    if (error) {
      console.log("Error deleting expense:", error);
    } else {
      fetchExpenses();
    }
  };

  // Task 4: Total expenses
  const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);

  // Task 7: Filter by search term
  const filteredExpenses = expenses.filter((exp) =>
    exp.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Task 5: Pie chart data - group by category
  const categoryTotals = expenses.reduce((acc, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
    return acc;
  }, {} as Record<string, number>);

  const pieData = {
    labels: Object.keys(categoryTotals),
    datasets: [
      {
        data: Object.values(categoryTotals),
        backgroundColor: [
          "#FF6384",
          "#36A2EB",
          "#FFCE56",
          "#4BC0C0",
          "#9966FF",
        ],
      },
    ],
  };

  // Task 6: Line chart data - group by month
  const monthlyTotals = expenses.reduce((acc, exp) => {
    const date = new Date(exp.created_at);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    acc[key] = (acc[key] || 0) + exp.amount;
    return acc;
  }, {} as Record<string, number>);

  const sortedMonths = Object.keys(monthlyTotals).sort();
  const lineData = {
    labels: sortedMonths,
    datasets: [
      {
        label: "Monthly Spending ($)",
        data: sortedMonths.map((m) => monthlyTotals[m]),
        borderColor: "#36A2EB",
        backgroundColor: "rgba(54, 162, 235, 0.2)",
        tension: 0.3,
        fill: true,
      },
    ],
  };

  return (
    <div className="container">
      <h2>Expense Tracker</h2>

      {/* FORM ROW */}
      <div className="formRow">
        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          type="number"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="Food">Food</option>
          <option value="Transport">Transport</option>
          <option value="Shopping">Shopping</option>
          <option value="Bills">Bills</option>
          <option value="Other">Other</option>
        </select>
        <button onClick={addExpense}>Add Expense</button>
      </div>

      {/* Task 7: Search */}
      <div className="searchRow">
        <input
          type="text"
          placeholder="Search by title..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Task 4: Total */}
      <div className="total">
        <strong>Total Expenses: ${total.toFixed(2)}</strong>
      </div>

      {/* EXPENSE LIST */}
      <ul>
        {filteredExpenses.map((exp) => (
          <li key={exp.id} className="expenseItem">
            <span>
              <strong>{exp.title}</strong> — ${exp.amount.toFixed(2)}{" "}
              <em>({exp.category})</em>
            </span>
            <button className="deleteBtn" onClick={() => deleteExpense(exp.id)}>
              Delete
            </button>
          </li>
        ))}
      </ul>

      {/* CHARTS */}
      {expenses.length > 0 && (
        <div className="charts">
          <div className="chart">
            <h3>Spending by Category</h3>
            <Pie data={pieData} />
          </div>
          <div className="chart">
            <h3>Monthly Spending</h3>
            <Line data={lineData} />
          </div>
        </div>
      )}
    </div>
  );
}

export default App;