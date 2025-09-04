import {
  View
} from "react-native";
import React, { PureComponent } from "react";
import styles from "../../../core/styles";
import Display from "../../../core/Display";
import TextView from "../../../component/TextView";


export const NoOrOff = ({data, value = ['OFF', 'ON']}) => {
  return (
    <TextView style={{ fontSize: 16, color: '#a0a0a0'}}> {value[data]} </TextView>
  )
}
//  default NoOrOff
