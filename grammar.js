/**
 * @file Syntax highlighting for the cscript programming language
 * @author Anish Teja Bramhajosyula <Anish.Teja@iiitb.ac.in>
 * @license GPL-3.0-or-later
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

// grammar.js
module.exports = grammar({
  name: 'cscript',

  // Treat standard whitespace as ignored tokens
  extras: $ => [
    /\s/,
    $.comment,
  ],

  word: $ => $.identifier,

  conflicts: $ => [
    [$._primary, $.arguments]
  ],

  rules: {
    // =================
    // START
    // =================
    program: $ => repeat($._declaration),

    // =================
    // DECLARATIONS
    // =================
    // The underscore prefix means this node won't clutter the final AST
    _declaration: $ => choice(
      $.class_declaration,
      $.function_declaration,
      $.variable_declaration,
      $._statement
    ),

    class_declaration: $ => seq(
      'class',
      field('name', $.identifier),
      optional(seq('>', field('superclass', $.identifier))),
      'as', '{',
      repeat($.function), 
      '}'
    ),

    function_declaration: $ => seq(
      'def',
      $.function
    ),

    variable_declaration: $ => seq(
      'var',
      field('name', $.identifier),
      optional(seq(':=', field('value', $._expression))),
      ';'
    ),

    // =================
    // STATEMENTS
    // =================
    _statement: $ => choice(
      $.expression_statement,
      $.for_statement,
      $.if_statement,
      $.print_statement,
      $.println_statement,
      $.return_statement,
      $.while_statement,
      $.block
    ),

    expression_statement: $ => seq(
      $._expression,
      ';'
    ),

    for_statement: $ => seq(
      'for',
      choice($.variable_declaration, $.expression_statement, ';'),
      optional(field('condition', $._expression)), ';',
      optional(field('increment', $._expression)),
      'do',
      field('body', $._statement)
    ),

    if_statement: $ => prec.right(seq(
      'if',
      field('condition', $._expression),
      'then', 'do',
      field('consequence', $._statement),
      optional(seq(
        'else', 'do',
        field('alternative', $._statement)
      ))
    )),

    print_statement: $ => seq('ioputf', $._expression, ';'),
    println_statement: $ => seq('ioputfn', $._expression, ';'),
    clock_statement: $ => seq('sysclockf', $._expression, ';'),

    return_statement: $ => seq(
      'jump',
      optional($._expression),
      ';'
    ),

    while_statement: $ => seq(
      'while',
      field('condition', $._expression),
      'do',
      field('body', $._statement)
    ),

    block: $ => seq(
      '{',
      repeat($._declaration),
      '}'
    ),

    // =================
    // EXPRESSIONS
    // =================
    _expression: $ => choice(
      $.assignment,
      $.binary_expression,
      $.unary_expression,
      $.call_expression,
      $.member_expression,
      $._primary
    ),

    // prec.right ensures a := b := c groups right-to-left
    assignment: $ => prec.right(1, seq(
      field('left', choice($.identifier, $.member_expression)), 
      ':=',
      field('right', $._expression)
    )),

    binary_expression: $ => choice(
      prec.left(2, seq(field('left', $._expression), 'or', field('right', $._expression))),
      prec.left(3, seq(field('left', $._expression), 'and', field('right', $._expression))),
      prec.left(4, seq(field('left', $._expression), choice('=', '/='), field('right', $._expression))),
      prec.left(5, seq(field('left', $._expression), choice('>', '>=', '<', '<='), field('right', $._expression))),
      prec.left(6, seq(field('left', $._expression), choice('+', '-'), field('right', $._expression))),
      prec.left(7, seq(field('left', $._expression), choice('*', '/', '%'), field('right', $._expression))),
      prec.right(8, seq(field('left', $._expression), '^', field('right', $._expression)))
    ),

    unary_expression: $ => prec(9, seq(
      choice('!', '-'),
      field('argument', $._expression)
    )),

    // Tree-sitter handles left-recursion flawlessly natively
    call_expression: $ => prec.left(10, seq(
      field('function', $._expression),
      '(',
      optional(field('arguments', $.arguments)),
      ')'
    )),

    member_expression: $ => prec.left(10, seq(
      field('object', choice($._expression, 'super')),
      '.',
      field('property', $.identifier)
    )),

    _primary: $ => choice(
      'true',
      'false',
      'nil',
      'this',
      $.number,
      $.string,
      $.identifier,
      seq('(', $._expression, ')')
    ),

    // =================
    // FUNCTIONS
    // =================
    function: $ => seq(
      field('name', $.identifier),
      '(',
      optional(field('parameters', $.parameters)),
      ')', 'as', 'do',
      field('body', $.block)
    ),

    parameters: $ => seq(
      $.identifier,
      repeat(seq(',', $.identifier))
    ),

    arguments: $ => seq(
      $._expression,
      repeat(seq(',', $._expression))
    ),

    // =================
    // LEXICAL GRAMMAR
    // =================
    number: $ => /\d+(\.\d+)?/,
    string: $ => /"[^"]*"/,
    identifier: $ => /[a-zA-Z_][a-zA-Z0-9_]*/,
    comment: $ => /\/\/.*/,
  }
});


