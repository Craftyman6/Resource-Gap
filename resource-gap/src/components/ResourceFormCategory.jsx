import { useState } from 'react';
import ResourceFormSubcategory from './ResourceFormSubcategory';
import ResourceFormService from './ResourceFormService';

function ResourceFormCategory({ category }) {
  const [selected, setSelected] = useState(false);

  const updateSubcategoryGroupValidity = (group) => {
    if (!group) {
      return;
    }

    const checkboxes = group.querySelectorAll('input[type="checkbox"]');
    const firstCheckbox = checkboxes[0];
    if (!firstCheckbox) {
      return;
    }

    const hasCheckedSubcategory = [...checkboxes].some(
      (checkbox) => checkbox.checked
    );
    firstCheckbox.setCustomValidity(
      !hasCheckedSubcategory ? "Select at least one subcategory." : ""
    );
  };

  const updateServiceGroupValidity = (group) => {
    if (!group) {
      return;
    }

    const checkboxes = group.querySelectorAll('input[type="checkbox"]');
    const firstCheckbox = checkboxes[0];
    if (!firstCheckbox) {
      return;
    }

    const hasCheckedService = [...checkboxes].some(
      (checkbox) => checkbox.checked
    );
    firstCheckbox.setCustomValidity(
      !hasCheckedService ? "Select at least one service." : ""
    );
  };

  return (
    <div
    className="resource-form-category"
    data-resource-form-category={category.name}>
      <input
      id={category.name+"-checkbox"}
      name={category.name}
      type="checkbox"
      data-resource-form-category-checkbox
      onChange={(e) => setSelected(e.currentTarget.checked)}/>
      <label
      htmlFor={category.name+"-checkbox"}>
        {category.name}
      </label>
      {selected && 
      <>
        <div
        className="subcategory-question"
        data-resource-form-subcategory-group
        ref={(group) => updateSubcategoryGroupValidity(group)}
        onChange={(event) => updateSubcategoryGroupValidity(event.currentTarget)}>
          <p>Please select at least one {category.name} subcategory that pertains to your resource:<span className="required-asterisk" aria-hidden="true"> *</span></p>
          {category.subcategories.map((subcategory) => {
            return (
              <ResourceFormSubcategory
              subcategory={subcategory}
              categoryName={category.name}
              key={category.name+"-"+subcategory.name}/>
            )
          })}
        </div>
        <div
        className="service-question"
        data-resource-form-service-group
        ref={(group) => updateServiceGroupValidity(group)}
        onChange={(event) => updateServiceGroupValidity(event.currentTarget)}>
          <p>Please select at least one {category.name} service that pertains to your resource:<span className="required-asterisk" aria-hidden="true"> *</span></p>
          {category.services.map((service) => {
            return (
              <ResourceFormService
              service={service}
              categoryName={category.name}
              key={category.name+"-"+service.name}/>
            )
          })}
        </div>
      </>}
    </div>
  )
}

export default ResourceFormCategory;