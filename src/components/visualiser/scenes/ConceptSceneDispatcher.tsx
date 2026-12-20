"use client";

import React from "react";
import {
  VariablesTypesOperatorsScene,
  ConditionsScene,
  ForLoopScene,
  WhileLoopScene,
  NestedLoopsScene,
  type InteractiveSceneProps,
} from "./CoreBasicsScenes";
import {
  StringsScene,
  ListsScene,
  TupleSetDictScenes,
} from "./DataStructuresScenes";
import {
  FunctionsScene,
  RecursionScene,
  ClassesObjectsScene,
  InheritanceScene,
  PolyEncapAbsScenes,
} from "./FunctionsOopScenes";
import {
  ExceptionsScene,
  ModulesFilesScene,
  AlgorithmsScene,
} from "./AdvancedAlgoScenes";

export function ConceptSceneDispatcher(props: InteractiveSceneProps) {
  const { kind } = props;

  switch (kind) {
    case "variables":
    case "types":
    case "operators":
    case "numbers":
      return <VariablesTypesOperatorsScene {...props} />;
    case "conditions":
      return <ConditionsScene {...props} />;
    case "for-loop":
      return <ForLoopScene {...props} />;
    case "while-loop":
      return <WhileLoopScene {...props} />;
    case "nested-loop":
      return <NestedLoopsScene {...props} />;
    case "string":
      return <StringsScene {...props} />;
    case "list":
      return <ListsScene {...props} />;
    case "tuple":
    case "set":
    case "dict":
      return <TupleSetDictScenes {...props} />;
    case "function":
      return <FunctionsScene {...props} />;
    case "recursion":
      return <RecursionScene {...props} />;
    case "class":
      return <ClassesObjectsScene {...props} />;
    case "inheritance":
      return <InheritanceScene {...props} />;
    case "polymorphism":
    case "encapsulation":
    case "abstraction":
      return <PolyEncapAbsScenes {...props} />;
    case "exception":
      return <ExceptionsScene {...props} />;
    case "modules":
    case "file":
      return <ModulesFilesScene {...props} />;
    case "search":
    case "sort":
      return <AlgorithmsScene {...props} />;
    default:
      return <VariablesTypesOperatorsScene {...props} />;
  }
}
