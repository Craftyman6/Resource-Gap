import { useState } from 'react';
import ResourceFormSubcategory from './ResourceFormSubcategory';
import ResourceFormService from './ResourceFormService';

function ResourceFormCategory({ category }) {
  const [selected, setSelected] = useState(false);

  return (
    <div
    className="resource-form-category"
    data-resource-form-category={category.name}>
      <input
      id={category.name+"-checkbox"}
      name={category.name}
      type="checkbox"
      onChange={(e) => {setSelected(e.target.checked)}}/>
      <label
      htmlFor={category.name+"-checkbox"}>
        {category.name}
      </label>
      {selected && 
      <>
        <div className="subcategory-question">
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
        <div className="service-question">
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