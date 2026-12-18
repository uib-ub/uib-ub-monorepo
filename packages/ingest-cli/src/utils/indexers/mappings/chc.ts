import { estypes } from '@elastic/elasticsearch'

type IndicesPutIndexTemplateRequest = estypes.IndicesPutIndexTemplateRequest
type MappingProperty = estypes.MappingProperty

const timespanComponent: MappingProperty = {
  "type": "object",
  "properties": {
    "edtf": {
      "type": "text",
    },
    "begin_of_the_begin": {
      "type": "date",
    },
    "end_of_the_begin": {
      "type": "date"
    },
    "begin_of_the_end": {
      "type": "date"
    },
    "end_of_the_end": {
      "type": "date",
    },
    "range": {
      "type": "date_range",
      "store": true
    }
  }
}

const labelComponent = (field?: string): MappingProperty => {
  return {
    "type": "text",
    "copy_to": field ?? '_label_all',
    "fields": {
      "keyword": {
        "type": "keyword",
        "ignore_above": 512
      }
    }
  }
};

const labelAllComponent: MappingProperty = {
  "type": "text",
  "store": true,
};

export const chcSourceSettings: IndicesPutIndexTemplateRequest = {
  "name": "chc-source-settings",
  "template": {
    "mappings": {
      "_source": {
        "excludes": [
          "_label_all",
          "*._label_all",
        ]
      }
    }
  }
}

export const chcCorePropertiesTemplateComponent: IndicesPutIndexTemplateRequest = {
  "name": "chc-core-properties-template-component",
  "template": {
    "mappings": {
      "properties": {
        "id": {
          "type": "text",
          "fields": {
            "keyword": {
              "type": "keyword"
            }
          }
        },
        "type": {
          "type": "text",
          "fields": {
            "keyword": {
              "type": "keyword"
            }
          }
        },
      },
    }
  },
  "_meta": {
    "description": "Mapping for core properties",
  }
}

export const chcDataFieldTemplateComponent: IndicesPutIndexTemplateRequest = {
  "name": "chc-data-field-template-component",
  "template": {
    "mappings": {
      "properties": {
        "data": {
          "type": "object",
          "enabled": false
        }
      },
    }
  },
  "_meta": {
    "description": "Mapping for a data field.",
  }
}

export const chcLabelTemplateComponent: IndicesPutIndexTemplateRequest = {
  "name": "chc-label-template-component",
  "template": {
    "mappings": {
      "properties": {
        "_label": labelComponent(),
        "_label_all": labelAllComponent
      },
    }
  },
  "_meta": {
    "description": "Mapping for _label",
  }
}

export const chcOwnersTemplateComponent: IndicesPutIndexTemplateRequest = {
  "name": "chc-owners-template-component",
  "template": {
    "mappings": {
      "properties": {
        "current_owner": {
          "type": "nested",
          "properties": {
            "id": {
              "type": "text",
              "fields": {
                "keyword": {
                  "type": "keyword"
                }
              }
            },
            "type": {
              "type": "text",
              "index": false,
            },
            "_label": labelComponent('current_owner._label_all'),
            "_label_all": labelAllComponent
          }
        }
      }
    }
  },
  "_meta": {
    "description": "Mapping for current_owner",
  }
}

export const chcMemberOfTemplateComponent: IndicesPutIndexTemplateRequest = {
  "name": "chc-member-of-template-component",
  "template": {
    "mappings": {
      "properties": {
        "member_of": {
          "type": "nested",
          "properties": {
            "id": {
              "type": "text",
              "fields": {
                "keyword": {
                  "type": "keyword"
                }
              }
            },
            "type": {
              "type": "text",
              "index": false,
            },
            "_label": labelComponent('member_of._label_all'),
            "_label_all": labelAllComponent
          }
        }
      }
    }
  },
  "_meta": {
    "description": "Mapping for member_of",
  }
}

export const chcProductionTemplateComponent: IndicesPutIndexTemplateRequest = {
  "name": "chc-production-template-component",
  "template": {
    "mappings": {
      "properties": {
        "produced_by": {
          "type": "nested",
          "properties": {
            "id": {
              "type": "text",
              "fields": {
                "keyword": {
                  "type": "keyword"
                }
              }
            },
            "type": {
              "type": "text",
              "index": false,
            },
            "_label": labelComponent('produced_by._label_all'),
            "_label_all": labelAllComponent,
            "technique": {
              "type": "nested",
              "properties": {
                "id": {
                  "type": "text",
                  "fields": {
                    "keyword": {
                      "type": "keyword"
                    }
                  }
                },
                "type": {
                  "type": "text",
                  "index": false,
                },
                "_label": labelComponent('produced_by.technique._label_all'),
                "_label_all": labelAllComponent,
              }
            },
            "carried_out_by": {
              "type": "nested",
              "properties": {
                "id": {
                  "type": "text",
                  "fields": {
                    "keyword": {
                      "type": "keyword"
                    }
                  }
                },
                "type": {
                  "type": "text",
                  "index": false,
                },
                "_label": labelComponent('produced_by.carried_out_by._label_all'),
                "_label_all": labelAllComponent,
              }
            },
            "timespan": timespanComponent
          }
        }
      }
    }
  },
  "_meta": {
    "description": "Mapping for produced_by",
  }
}