function ResourceFormSubcategory({ subcategory, categoryName }) {
  const id = categoryName + "-" + subcategory.name;

  return (
    <div
    className="resource-form-subcategory"
    data-resource-form-subcategory={subcategory.name}>
      <label
      htmlFor={id+"-subcategory-checkbox"}>
        {subcategory.name}
      </label>
      <input
      id={id+"-checkbox"}
      name={subcategory.name}
      type="checkbox"/>
    </div>
  )
}

export default ResourceFormSubcategory;