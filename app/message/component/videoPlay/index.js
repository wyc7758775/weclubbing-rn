import React, {PureComponent} from "react";
import styles from "../../../core/styles";
import {View} from "react-native";
import ImVideo from "./imVideo";
import PropTypes from "prop-types";

export default class videoPlay extends PureComponent {

    constructor(props) {
        super(props);
    }

    render() {
        const { source, exitViewOnPress } = this.props;
        return (
            <View style={styles.container}>
                {
                    source ? <ImVideo width={'100%'} height={'100%'} source={source} exitViewOnPress={exitViewOnPress}/> : null

                }
            </View>
        );
    }
}
videoPlay.propTypes = {
    source:PropTypes.object,
    exitViewOnPress:PropTypes.func,
}
videoPlay.defaultProps = {
    source:null,
    exitViewOnPress:null,
}
