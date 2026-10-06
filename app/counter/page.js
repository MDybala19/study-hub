import Counter from "../../components/Counter";

// Counter page: uses the Counter component and passes it a prop
export default function CounterPage() {
  return (
    <div>
      <h1>Counter</h1>
      <Counter title="Click Counter" />
    </div>
  );
}