import React, { Component,} from 'react';
import PropTypes from 'prop-types';
import Display from "./core/Display";
import {
 ViewPropTypes,
 StyleSheet,
 View,
 TouchableOpacity,
 TouchableNativeFeedback,
 Platform,
 Dimensions,
    Animated,
 Text
} from 'react-native';
const {height, width} = Dimensions.get('window');

export default class AddDefaultTabBar extends Component {
 //属性声名
 static propTypes = {
  goToPage: PropTypes.func,
  activeTab: PropTypes.number,
  tabs: PropTypes.array,
  backgroundColor: PropTypes.string,
  activeTextColor: PropTypes.string,
  inactiveTextColor: PropTypes.string,
  textStyle: Text.propTypes.style,
  tabStyle: ViewPropTypes.style,
  renderTab: PropTypes.func,
  underlineStyle: ViewPropTypes.style,
 };
 //默认属性
 static defaultProps = {
  activeTextColor: '#F165D0',
  inactiveTextColor: 'black',
  backgroundColor: null,
 }

 componentWillUnmount(): void {
  if(this.timer){
   clearTimeout(this.timer)
  }
 }

 onPressHandler =(page)=>{
  if(this.timer){
     clearTimeout(this.timer)
  }
  this.timer = setTimeout(()=>{
   this.props.goToPage(page);
  },100)
 }

 renderTab(name, page, isTabActive) {
  const { activeTextColor, inactiveTextColor, textStyle, } = this.props;
  const textColor = isTabActive ? activeTextColor : inactiveTextColor;
  const fontWeight = isTabActive ? 'bold' : 'normal';
//   const viewStyle = isTabActive ? [styles.tab, { borderBottomWidth: Constant.sizeDividerLarge, borderColor: Constant.colorPrimary }] : styles.tab;

  if (Platform.OS !== 'ios') {
   return <TouchableNativeFeedback
    delayPressIn={0}
    background={TouchableNativeFeedback.SelectableBackground()}
    key={name + page}
    accessible={true}
    accessibilityLabel={name}
    accessibilityTraits='button'
    onPress={() => {
     this.onPressHandler(page);
    }}
   >
    <View style={[styles.tab, this.props.tabStyle,]}>
     <Text style={[{ color: textColor, fontWeight}, textStyle,]}>
      {name}
     </Text>
    </View>
   </TouchableNativeFeedback>
  }

  return <TouchableOpacity
   key={name + page}
   accessible={true}
   accessibilityLabel={name}
   accessibilityTraits='button'
   onPress={() => {
    this.onPressHandler(page);
   }}
  >
   <View style={[styles.tab, this.props.tabStyle,]}>
    <Text style={[{ color: textColor, fontWeight}, textStyle,]}>
     {name}
    </Text>
   </View>
  </TouchableOpacity>;
 }

 render() {
  return (
   <View style={{flexDirection: 'row'}}>
    {this.props.tabs.map((name, page) => {
     const isTabActive = this.props.activeTab === page;
     const renderTab = this.props.renderTab || this.renderTab;
     return this.renderTab(name, page, isTabActive);
    })}
   </View>
  );
 }
}



const styles = StyleSheet.create({
 tab: {
  width:Display.w1(100),
  alignItems: 'center',
  justifyContent: 'center',
  marginTop : 15,
  paddingBottom: 10,
  marginLeft: 10,
 },
 tabs: {
  height: 50,
  flexDirection: 'row',
  justifyContent: 'space-around',
  borderWidth: 1,
  borderTopWidth: 0,
  borderLeftWidth: 0,
  borderRightWidth: 0,
  borderColor: '#ccc',
 },
});
