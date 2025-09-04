/**
 *
 */
import React from 'react';
import {View} from "react-native";

import NavView from "../core/NavView";
import ButtonImage from "./ButtonImage";

class MediaDownloadView extends NavView {

    constructor(props) {
        super(props);
        this.state = {cache:null};
    }

    cache = (cache) => {
        this.setState({cache:cache});
    };

    save = () => {
        if(this.state.cache && this.state.cache.save){
            this.state.cache.save();
        }
    };

    render() {
        if(!this.state.cache || !this.state.cache.local())return null;
        return (
            <View key="download" style={{position:'absolute',right:16,bottom:16}}>
                <ButtonImage imageWidth={28} imageHeight={28} image={require("../img/download.png")} onPress={this.save}/>
            </View>
        );
    }

}

export default MediaDownloadView;