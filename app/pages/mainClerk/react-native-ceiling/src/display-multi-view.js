
import React, {Component} from 'react'
import {View} from "react-native"
import {DisplayView} from "./display-view"

export class DisplayMultiView extends Component {

    constructor(props) {
        super(props)
    }

    render() {
        let {views, showIndex} = this.props
        return (
            <React.Fragment>
                {
                    views.map((value, index) => {
                        return <DisplayView ifIs={showIndex === index} show={value} elseShow={<View/>} justHide={true}/>
                    })
                }
            </React.Fragment>
        );
    }
}
