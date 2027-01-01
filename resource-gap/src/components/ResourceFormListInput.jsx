function ResourceFormListInput({ name, item, index, required, setList }) {
  const handleNameChange = (event) => {
    const newItem = event.target.value;
    setList((list) =>
      list.map((currentItem, currentItemIndex) => {
        if (index !== currentItemIndex) {
          return currentItem;
        } else {
          return newItem;
        }
      })
    );
  };

  const removeItem = () => {
    setList((list) =>
      (required && list.length <= 1) ? list :
      list.filter((_, currentItemIndex) => index !== currentItemIndex)
    );
  };

  return (
    <div className="resource-form-list-item">
      <input name={name} value={item} required onChange={handleNameChange} />
      <button type="button" onClick={removeItem}>X</button>
    </div>
  )
}

export default ResourceFormListInput;