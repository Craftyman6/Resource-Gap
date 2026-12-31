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
        <u>{category.name}</u>
      </label>
      {selected && 
      <>
        <p>Please select applicable {category.name} subcategories and services that pertains to your resource</p>
        <p><b>Subcategories</b></p>
        {category.subcategories.map((subcategory) => {
          return (
            <ResourceFormSubcategory
            subcategory={subcategory}
            categoryName={category.name}
            key={category.name+"-"+subcategory.name}/>
          )
        })}
        <p><b>Services</b></p>
        {category.services.map((service) => {
          return (
            <ResourceFormService
            service={service}
            categoryName={category.name}
            key={category.name+"-"+service.name}/>
          )
        })}
      </>}
    </div>
  )
}

export default ResourceFormCategory;