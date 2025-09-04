import React, {Component} from 'react';
import PropTypes from 'prop-types';
import NavView from "../../core/NavView";
import {TouchableOpacity, View} from "react-native";

import Display from "../../core/Display";
import FitImage from "../../FitImage";

class ImageModule extends NavView{

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        source:null,
        imageList:[],
        index:0,
    };

    props : {
        source:any,
        imageList:any,
        index:PropTypes.number,
    };

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    render() {
        if (!this.props.source || !this.props.imageList.length) {
            return null;
        }

        return(
            <TouchableOpacity activeOpacity={1}
                              onPress={ ()=> {
                                  this.openView("MediaPageView",{list:this.props.imageList, index:this.props.index});
                              }}
            >
                <FitImage source={this.props.source} width={Display.w1(343)}/>
            </TouchableOpacity>
        )
    }

}

export default ImageModule;
