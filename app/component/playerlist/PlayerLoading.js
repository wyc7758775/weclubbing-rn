/**
 *
 */
import React, {PureComponent} from 'react';
import PropTypes from 'prop-types';
import {ActivityIndicator, View} from "react-native";
import WrapComponent from "../wrap-component/WrapComponent";
import styles from "../../core/styles"
class PlayerLoading extends PureComponent<{}> {

    constructor(props) {
        super(props);
        this.state={
            showLoading:false,
        }
        this.currentTime = 0;
        this.bufferedTime = 0;
    }
    componentDidMount(){

    }

    setCurrentTime = (current) => {
        this.currentTime = current;
    }

    setBufferedTime = (buffered) => {
        this.bufferedTime = buffered;
        //加载不超过播放三秒加loading
        if(this.bufferedTime - this.currentTime < 2){
            this.setState({showLoading:true})
        }else{
            this.setState({showLoading:false})
        }

    }

    render() {

        return (
            <View style={[styles.centerView,{width:'100%',height:'100%'}]}>
                {
                    this.state.showLoading ?
                        <ActivityIndicator size="large" color="#ffffff"/>:null
                }

            </View>
        );
    }
}
export default WrapComponent(PlayerLoading);
