import ResourceFormListInput from "./ResourceFormListInput";
import { useState } from 'react';

function ResourceFormList({ name, question, required, singletonName }){
  const [list, setList] = useState(required ? [""] : []);

  const addItem = () => {
    setList((currentList) => [
      ...currentList,
      "",
    ]);
  }

  return (
    <div
      id={name+"-list-input"}
      className="resource-list-input"
      data-resource-form-list={name}
    >
      <p>
        {question}
        {required && <span className="required-asterisk" aria-hidden="true"> *</span>}
      </p>
      {list.map((item, index) => (
        <ResourceFormListInput
          key={index}
          name={name}
          item={item}
          index={index}
          required={required}
          setList={setList}
        />
      ))}
      <button type="button" className="item-add-button" onClick={addItem}>Add {singletonName}</button>
    </div>
  )
}

export default ResourceFormList;