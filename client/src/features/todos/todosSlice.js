// import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
// import axios from "axios";

// const API = import.meta.env.VITE_API_URL || "http://localhost:4000";

// // Async thunks
// export const fetchTodos = createAsyncThunk("todos/fetchTodos", async () => {
//   const res = await axios.get(`${API}/api/todos`);
//   return res.data;
// });

// export const addTodo = createAsyncThunk("todos/addTodo", async (text) => {
//   const res = await axios.post(`${API}/api/todos`, { text });
//   return res.data;
// });

// export const toggleTodo = createAsyncThunk("todos/toggleTodo", async (todo) => {
//   const res = await axios.patch(`${API}/api/todos/${todo.id}`, {
//     completed: !todo.completed,
//   });
//   return res.data;
// });

// export const deleteTodo = createAsyncThunk("todos/deleteTodo", async (id) => {
//   await axios.delete(`${API}/api/todos/${id}`);
//   return id;
// });

// const todosSlice = createSlice({
//   name: "todos",
//   initialState: { items: [], status: "idle", error: null },
//   reducers: {},
//   extraReducers: (builder) => {
//     builder
//       // fetch
//       .addCase(fetchTodos.pending, (state) => {
//         state.status = "loading";
//       })
//       .addCase(fetchTodos.fulfilled, (state, action) => {
//         state.status = "succeeded";
//         state.items = action.payload;
//       })
//       .addCase(fetchTodos.rejected, (state, action) => {
//         state.status = "failed";
//         state.error = action.error.message;
//       })
//       // add
//       .addCase(addTodo.fulfilled, (state, action) => {
//         state.items.push(action.payload);
//       })
//       // toggle
//       .addCase(toggleTodo.fulfilled, (state, action) => {
//         const idx = state.items.findIndex((t) => t.id === action.payload.id);
//         if (idx !== -1) state.items[idx] = action.payload;
//       })
//       // delete
//       .addCase(deleteTodo.fulfilled, (state, action) => {
//         state.items = state.items.filter((t) => t.id !== action.payload);
//       });
//   },
// });

// export default todosSlice.reducer;

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API = import.meta.env.VITE_API_URL || "http://localhost:4000";

const buildQuery = (params = {}) => {
  const qp = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && `${val}` !== "")
      qp.append(key, val);
  });
  return qp.toString() ? `?${qp.toString()}` : "";
};

// Fetch with search/filter/sort/pagination
export const fetchTodos = createAsyncThunk(
  "todos/fetchTodos",
  async (params = {}) => {
    const qs = buildQuery(params);
    const res = await axios.get(`${API}/api/todos${qs}`);
    return res.data; // { data, page, limit, total, totalPages, hasPrevPage, hasNextPage }
  }
);

export const addTodo = createAsyncThunk(
  "todos/addTodo",
  async (text, { getState }) => {
    const res = await axios.post(`${API}/api/todos`, { text });
    return res.data;
  }
);

export const toggleTodo = createAsyncThunk("todos/toggleTodo", async (todo) => {
  const res = await axios.patch(`${API}/api/todos/${todo._id || todo.id}`, {
    completed: !todo.completed,
  });
  return res.data;
});

export const deleteTodo = createAsyncThunk("todos/deleteTodo", async (id) => {
  await axios.delete(`${API}/api/todos/${id}`);
  return id;
});

const initialState = {
  items: [],
  status: "idle",
  error: null,
  // pagination & filters (UI state)
  page: 1,
  limit: 5,
  total: 0,
  totalPages: 1,
  hasPrevPage: false,
  hasNextPage: false,
  q: "",
  completed: "all", // 'all' | 'true' | 'false'
  sortBy: "createdAt",
  order: "desc",
};

const todosSlice = createSlice({
  name: "todos",
  initialState,
  reducers: {
    setQuery(state, action) {
      // Update UI filter/sort state (doesn't fetch by itself)
      Object.assign(state, action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTodos.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchTodos.fulfilled, (state, action) => {
        state.status = "succeeded";
        const {
          data,
          page,
          limit,
          total,
          totalPages,
          hasPrevPage,
          hasNextPage,
        } = action.payload;
        state.items = data;
        state.page = page;
        state.limit = limit;
        state.total = total;
        state.totalPages = totalPages;
        state.hasPrevPage = hasPrevPage;
        state.hasNextPage = hasNextPage;
      })
      .addCase(fetchTodos.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      })
      .addCase(addTodo.fulfilled, (state, action) => {
        // Optionally: push and adjust counts, or refetch. For simplicity push:
        state.items.unshift(action.payload);
        state.total += 1;
      })
      .addCase(toggleTodo.fulfilled, (state, action) => {
        const idx = state.items.findIndex(
          (t) => (t._id || t.id) === (action.payload._id || action.payload.id)
        );
        if (idx !== -1) state.items[idx] = action.payload;
      })
      .addCase(deleteTodo.fulfilled, (state, action) => {
        state.items = state.items.filter(
          (t) => (t._id || t.id) !== action.payload
        );
        state.total = Math.max(0, state.total - 1);
      });
  },
});

export const { setQuery } = todosSlice.actions;
export default todosSlice.reducer;
