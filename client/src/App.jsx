import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchTodos, addTodo, setQuery } from "./features/todos/todosSlice";
import TodoList from "./features/todos/TodoList";

export default function App() {
  const dispatch = useDispatch();

  const {
    status,
    error,
    page,
    limit,
    q,
    completed,
    sortBy,
    order,
    hasPrevPage,
    hasNextPage,
  } = useSelector((s) => s.todos);

  const [text, setText] = useState("");
  const [search, setSearch] = useState(q || "");
  const [filterCompleted, setFilterCompleted] = useState(completed || "all");
  const [sortField, setSortField] = useState(sortBy || "createdAt");
  const [sortOrder, setSortOrder] = useState(order || "desc");
  const [pageSize, setPageSize] = useState(limit || 5);

  useEffect(() => {
    dispatch(
      fetchTodos({
        page: page || 1,
        limit: limit || 5,
        q: q || "",
        sortBy: sortBy || "createdAt",
        order: order || "desc",
        completed: completed === "all" ? undefined : completed,
      })
    );
  }, []);

  const runFetch = (overrides = {}) => {
    dispatch(
      fetchTodos({
        page,
        limit: pageSize,
        q: search,
        completed: filterCompleted === "all" ? undefined : filterCompleted,
        sortBy: sortField,
        order: sortOrder,
        ...overrides,
      })
    );
  };

  const onAdd = (e) => {
    console.log("on Add called");
    e.preventDefault();
    if (!text.trim()) return;
    dispatch(addTodo(text.trim()));
    setText("");
  };

  const onApplyFilters = (e) => {
    console.log("on filter called");
    e.preventDefault();
    runFetch({ page: 1 });
  };

  const nextPage = () => hasNextPage && runFetch({ page: page + 1 });
  const prevPage = () =>
    hasPrevPage && runFetch({ page: Math.max(1, page - 1) });

  return (
    <div className="container">
      <h1>Todo App</h1>

      <form onSubmit={onAdd} className="row">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a task..."
          aria-label="Todo text"
        />
        <button type="submit">Add</button>
      </form>

      <form
        onSubmit={onApplyFilters}
        className="row"
        style={{ flexWrap: "wrap", gap: 8 }}
      >
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search text…"
          style={{ flex: 2, minWidth: 180 }}
        />

        <select
          value={filterCompleted}
          onChange={(e) => setFilterCompleted(e.target.value)}
          aria-label="Filter by completion"
        >
          <option value="all">All</option>
          <option value="false">Active</option>
          <option value="true">Completed</option>
        </select>

        <select
          value={sortField}
          onChange={(e) => setSortField(e.target.value)}
          aria-label="Sort field"
        >
          <option value="createdAt">Created At</option>
          <option value="text">Text</option>
          <option value="completed">Completed</option>
        </select>

        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          aria-label="Sort order"
        >
          <option value="desc">Desc</option>
          <option value="asc">Asc</option>
        </select>

        <select
          value={pageSize}
          onChange={(e) => setPageSize(Number(e.target.value))}
          aria-label="Page size"
        >
          <option value={5}>5</option>
          <option value={10}>10</option>
          <option value={20}>20</option>
        </select>

        <button type="submit">Apply</button>
      </form>

      {status === "loading" && <p>Loading…</p>}
      {error && <p className="error">Error: {error}</p>}

      <TodoList />

      <div
        className="row"
        style={{ justifyContent: "space-between", marginTop: 8 }}
      >
        <button disabled={!hasPrevPage} onClick={prevPage}>
          Prev
        </button>
        <span style={{ alignSelf: "center" }}>Page {page}</span>
        <button disabled={!hasNextPage} onClick={nextPage}>
          Next
        </button>
      </div>
    </div>
  );
}
