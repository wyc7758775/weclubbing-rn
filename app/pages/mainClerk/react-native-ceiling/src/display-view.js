import React, {Component} from 'react'
import {View} from "react-native"

export class DisplayView extends Component {
    constructor(props: IProps) {
        super(props)
    }

    render() {
        let {ifIs, elseShow, show, justHide} = this.props

        if (!justHide) {
            return ifIs ? show : elseShow
        }
        return (
            <React.Fragment>
                <View style={[{overflow: "hidden"}, {height: ifIs ? "auto" : 0}]}>{show}</View>
                <View style={[{overflow: "hidden"}, {height: !ifIs ? "auto" : 0}]}>{elseShow}</View>
            </React.Fragment>
        );
    }
}
