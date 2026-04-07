import { useSelector } from "react-redux";
import TodoItem from "./TodoItem";

export default function TodoList() {
  const items = useSelector((s) => s.todos.items);

  if (!items.length) {
    return <p>No todos yet. Add one above!</p>;
  }

  return (
    <ul className="list">
      {items.map((todo) => (
        <TodoItem key={todo._id || todo.id} todo={todo} />
      ))}
    </ul>
  );
}
