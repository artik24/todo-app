import { useDispatch } from "react-redux";
import { toggleTodo, deleteTodo } from "./todosSlice";

export default function TodoItem({ todo }) {
  const dispatch = useDispatch();

  return (
    <li className="item">
      <label>
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => dispatch(toggleTodo(todo))}
        />
        <span className={todo.completed ? "done" : ""}>{todo.text}</span>
      </label>
      <button
        className="danger"
        onClick={() => dispatch(deleteTodo(todo._id || todo.id))}
      >
        Delete
      </button>
    </li>
  );
}
