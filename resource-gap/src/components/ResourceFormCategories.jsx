import ResourceFormCategory from "./ResourceFormCategory";

function updateGroupValidity(group) {
  if (!group) {
    return;
  }

  const checkboxes = group.querySelectorAll(
    "[data-resource-form-category-checkbox]"
  );
  const firstCheckbox = checkboxes[0];
  if (!firstCheckbox) {
    return;
  }

  const hasCheckedOption = [...checkboxes].some((checkbox) => checkbox.checked);
  firstCheckbox.setCustomValidity(
    !hasCheckedOption ? "Select at least one category." : ""
  );
}

function ResourceFormCategories({ categories }) {
  return (
    <div
    className="category-question"
    ref={(group) => updateGroupValidity(group)}
    onChange={(event) => updateGroupValidity(event.currentTarget)}>
      <p>Please select at least one category that correctly labels your resource:<span className="required-asterisk" aria-hidden="true"> *</span></p>
      {categories.map((category) => {
        return (
          <ResourceFormCategory
          category={category}
          key={category.name}/>
        )
      })}
    </div>
  )
}

export default ResourceFormCategories;