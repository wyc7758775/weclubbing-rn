
import React from 'react'
import {View, TouchableOpacity} from 'react-native'
import comStyles from "../../../../core/styles";
import Display from "../../../../core/Display";
import TextView from "../../../../component/TextView";

export default class StickyButton extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      currentIndex: 0
    }
  }

  render() {
    const {currentIndex} = this.state
    return (
      <View style={[comStyles.line, comStyles.justifyAround, {backgroundColor: 'white'}]}>
        {
          this.props.children.map((item, index) =>  <TouchableOpacity
            onPress={() => {
              this.setState({
                currentIndex: index
              })
              this.props.onPress(item.num, index)
            }}
            key={index}
            style={[comStyles.centerView, comStyles.flex, {
              paddingRight: Display.w1(25),
              paddingTop: Display.w1(8),
              paddingBottom: 8
            }]}
          >
            <TextView style={[{
              fontSize: currentIndex === index ? 18 : 16,
              color: "#37424D",
              fontWeight: currentIndex === index ? 'bold' : 'normal'
            }]}>
              {item.name}
            </TextView>
            <View style={{
              marginTop: Display.w1(6),
              height: Display.w1(4),
              width: Display.w1(20),
              borderRadius: 5,
              backgroundColor: currentIndex === index ? "#37424D" : "transparent",
            }}/>
          </TouchableOpacity>)
        }
      </View>
    )
  }
}
