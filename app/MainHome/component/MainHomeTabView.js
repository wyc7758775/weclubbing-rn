import React, { Component } from 'react';
import PropTypes from 'prop-types';
import {
    View,
    Image,
    Animated,
    TouchableOpacity,
} from "react-native";

import styles from "../../core/styles";
import Display from "../../core/Display";
import util from "../../core/util";

import TextView from "../../component/TextView";

//活动item
class MainHomeTabView extends Component<{}> {

    constructor(props) {
        super(props);

        this.state = {
            curTabIndex:0,
        }
    }

    static defaultProps = {
        onPressChangeTab: null,
        height: null,
        tabArr:[],
    };

    props: {
        onPressChangeTab: PropTypes.func,
        height: PropTypes.number,
        tabArr: PropTypes.array,
    };

    componentDidMount() {
    }

    componentWillUnmount() {
        this.timer && clearTimeout(this.timer);
    }

    changeTab = (index) => {
        if (index == this.state.curTabIndex) {
            return;
        }

        if (this.props.onPressChangeTab) {
            this.setState({curTabIndex:index}, ()=>{
                let stateOffset = null;
                for (let i = 0; i < this.props.tabArr.length; i++) {
                    let tabItem = this.props.tabArr[index];
                    if (index == i) {
                        stateOffset = tabItem.animateOffset;
                    }else {
                        tabItem.animateOffset.setValue(0);
                    }
                }
                if (stateOffset) {
                    Animated.timing(stateOffset, {
                        toValue: 1,
                        duration: 400,
                        useNativeDriver: true
                    }).start(()=>{
                        this.props.onPressChangeTab(index);
                    });
                }
            });
        }
    }

    renderTabItemView = (index) => {
        if (!this.props.tabArr[index]) {
            return null;
        }

        let tabItem = this.props.tabArr[index];

        let bIsSelect = this.state.curTabIndex === index;
        let tabAnimateOffset = tabItem.animateOffset;

        return (
            <TouchableOpacity style={[styles.middle, {marginLeft:index > 0 ? Display.w1(35) : 0}]} onPress={()=>{ this.changeTab(index); }} key={''+index}>
                {
                    bIsSelect ?
                        <TextView style={{fontSize:util.displayFontSizeLock(18), color:'#27292B', fontWeight:'600', zIndex: 3}}>{tabItem.name}</TextView>
                        :
                        <TextView style={{fontSize:util.displayFontSizeLock(16), color:'#27292B'}}>{tabItem.name}</TextView>
                }
                {
                    bIsSelect ?
                        <View>
                            <Image style={{width:Display.w1(56), height:Display.w1(16), resizeMode:'contain', marginTop:-Display.w1(10), zIndex: 1}} source={require('../../img/mainhome/click.png')}/>
                            <Animated.View style={[styles.absolute, {top:-Display.w1(10), backgroundColor:global_mainColor.backgroundColor, zIndex: 2, width:Display.w1(56), height:Display.w1(16),
                                transform: [{
                                    translateX: tabAnimateOffset.interpolate({
                                        inputRange: [0, 1],
                                        outputRange: [0, Display.w1(56)]
                                    }),
                                }]
                            }]}>
                            </Animated.View>
                        </View>
                        : null
                }
            </TouchableOpacity>
        );
    }

    render() {
        let tabArrView = [];
        for (let i = 0; i < this.props.tabArr.length; i++) {
            tabArrView.push(this.renderTabItemView(i))
        }

        return (
            <View style={{backgroundColor:'#F8F8F8', width:'100%'}}>
                {/*商品*/}
                <View style={[styles.line, styles.middle, {
                    height:this.props.height,
                    paddingLeft: Display.w1(12),
                }]}>
                    {tabArrView}
                </View>
            </View>
        );
    }
}

export default MainHomeTabView;
