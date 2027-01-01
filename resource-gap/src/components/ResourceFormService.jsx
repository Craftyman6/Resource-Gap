function ResourceFormService({ service, categoryName }) {
  const id = categoryName + "-" + service.name;

  return (
    <div
    className="resource-form-service"
    data-resource-form-service={service.name}>
      <label
      htmlFor={id+"-service-checkbox"}>
        {service.name}
      </label>
      <input
      id={id+"-checkbox"}
      name={service.name}
      type="checkbox"/>
    </div>
  )
}

export default ResourceFormService;