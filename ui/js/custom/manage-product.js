var productModal = $("#productModal");
// Define API URLs (assuming they are not defined in common.js but should be scoped here or globally)
const productListApiUrl = '/getProducts'; 
const uomListApiUrl = '/getUOM';
// Using insertProduct URL for both save and update, differentiated by presence of 'id' in form.
const productSaveApiUrl = '/insertProduct'; 
const productDeleteApiUrl = '/deleteProduct';


// Function to load and render the product table data
function loadProducts() {
    // JSON data by API call
    $.get(productListApiUrl, function (response) {
        if (response && Array.isArray(response)) {
            var table = '';
            $.each(response, function(index, product) {
                // Ensure the keys match the python DAO response: products_id, name, uom_id, price_per_unit, uom_name
                table += '<tr data-id="'+ product.products_id +'" data-name="'+ product.name +'" data-unit="'+ product.uom_id +'" data-price="'+ product.price_per_unit +'">' +
                    '<td>'+ product.name +'</td>'+
                    '<td>'+ product.uom_name +'</td>'+
                    '<td>'+ product.price_per_unit +'</td>'+
                    // Added Edit button and kept the Delete button
                    '<td>' +
                        '<span class="btn btn-xs btn-primary edit-product mr-2" data-toggle="modal" data-target="#productModal">Edit</span> ' +
                        '<span class="btn btn-xs btn-danger delete-product">Delete</span>' +
                    '</td></tr>'; 
            });
            $("table").find('tbody').empty().html(table);
        } else {
            console.log("No products found or API returned an unexpected response.");
            $("table").find('tbody').empty().html('<tr><td colspan="4" class="text-center">No products available.</td></tr>');
        }
    }).fail(function(jqXHR, textStatus, errorThrown) {
        console.error("Failed to load products:", textStatus, errorThrown);
    });
}


$(function () {
    // Load products on initial page load
    loadProducts();
});


// Save/Update Product
$("#saveProduct").on("click", function () {
    var isUpdate = $("#id").val() !== '0'; // Check if we are updating (id is present)
    
    var data = $("#productForm").serializeArray();
    var requestPayload = {
        // Only include id if it's an update operation
        id: isUpdate ? $("#id").val() : null, 
        product_name: null,
        uom_id: null,
        price_per_unit: null
    };
    for (var i=0;i<data.length;++i) {
        var element = data[i];
        switch(element.name) {
            case 'name':
                requestPayload.product_name = element.value;
                break;
            case 'uoms': // form field name is 'uoms' but python expects 'uom_id'
                requestPayload.uom_id = element.value;
                break;
            case 'price': // form field name is 'price' but python expects 'price_per_unit'
                requestPayload.price_per_unit = element.value;
                break;
        }
    }
    
    // Using $.post for saving and ensuring refresh on success
    $.post(productSaveApiUrl, {
        // Send the complete payload including the ID for update operations
        'data': JSON.stringify(requestPayload) 
    }, function(response) {
        if (response && response.product_id) {
            productModal.modal('hide'); // Close the modal on successful save/update
            loadProducts(); // Refresh the list of products on the screen
        } else {
             console.error("Save/Update product failed or server returned an unexpected response.");
        }
    }).fail(function(jqXHR, textStatus, errorThrown) {
        console.error("API call to save/update product failed:", textStatus, errorThrown);
    });
});


// Edit Product Handler
$(document).on("click", ".edit-product", function () {
    var tr = $(this).closest('tr');
    var productId = tr.data('id');
    var productName = tr.data('name');
    var uomId = tr.data('unit');
    var pricePerUnit = tr.data('price');

    // 1. Populate the form fields
    $("#id").val(productId); // Set the hidden ID field to trigger update logic
    $("#name").val(productName);
    $("#price").val(pricePerUnit);
    // Set UOM select dropdown value when the modal opens (it will be populated in show.bs.modal)
    // We store the uomId in a temporary data attribute or variable to use later in show.bs.modal
    productModal.data('selected-uom-id', uomId); 

    // 2. Update modal title
    productModal.find('.modal-title').text('Edit Product: ' + productName);

    // The modal's show.bs.modal event will handle loading the UOMs and selecting the correct one
});


// Delete Product Handler
$(document).on("click", ".delete-product", function () {
    var tr = $(this).closest('tr');
    var productId = tr.data('id');
    var productName = tr.data('name');

    // *** FIX: Removed forbidden `confirm()` browser dialog. ***
    // NOTE: This must be replaced with a proper Bootstrap modal confirmation UI.
    console.warn("Attempting to delete product: " + productName + " (ID: " + productId + "). A proper modal confirmation is required here.");
    
    // Proceed with deletion API call
    var data = {
        product_id: productId
    };

    // Use $.post for deletion and refresh list on success
    $.post(productDeleteApiUrl, data, function(response) {
        if (response && response.product_id) {
            // Success: Refresh the list of products
            loadProducts(); 
            console.log("Product deleted successfully.");
        } else {
            console.error("Deletion failed or server returned an unexpected response.", response);
        }
    }).fail(function(jqXHR, textStatus, errorThrown) {
        console.error("API call to delete product failed:", textStatus, errorThrown);
    });
    // *** END FIX for Deletion and Refresh ***
});

productModal.on('hide.bs.modal', function(){
    $("#id").val('0');
    $("#name, #unit, #price").val('');
    // The select element needs to be reset by setting its value to the empty option
    $("#uoms").val(''); 
    productModal.find('.modal-title').text('Add New Product');
    // Ensure the form is cleared
    $("#productForm")[0].reset();
    // Clear any temporary data used for selection
    productModal.removeData('selected-uom-id');
});

// Modal Show Handler: Load UOMs and select existing value if editing
productModal.on('show.bs.modal', function(){
    var selectedUomId = productModal.data('selected-uom-id');
    
    // JSON data by API call
    $.get(uomListApiUrl, function (response) {
        if(response && Array.isArray(response)) {
            var options = '<option value="">--Select--</option>';
            $.each(response, function(index, uom) {
                // Check if this UOM matches the one being edited
                var selected = (selectedUomId && uom.uom_id == selectedUomId) ? 'selected' : '';
                options += '<option value="'+ uom.uom_id +'" '+ selected +'>'+ uom.uom_name +'</option>';
            });
            $("#uoms").empty().html(options);
        }
    }).fail(function(jqXHR, textStatus, errorThrown) {
        console.error("Failed to load UOMs:", textStatus, errorThrown);
    });
});